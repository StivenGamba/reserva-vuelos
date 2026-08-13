// src/routes/bookings.js
const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const Reservation = require('../models/Reservation');
const Purchase = require('../models/Purchase');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { enviarConfirmacionCompra } = require('../utils/mailer');

// R2: Reservar un vuelo (o itinerario de varios vuelos)
router.post('/reservas', requireAuth, (req, res) => {
  try {
    // flightIds puede llegar como string unico o arreglo (itinerario multi-vuelo)
    let { flightIds, pasajeros } = req.body;
    if (!Array.isArray(flightIds)) flightIds = [flightIds];
    pasajeros = parseInt(pasajeros, 10) || 1;

    const reserva = Reservation.create({
      userId: req.session.userId,
      flightIds,
      pasajeros
    });

    req.flash('success', 'Vuelo reservado con exito. Ya puedes proceder a la compra.');
    res.redirect(`/reservas/${reserva.id}`);
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('back');
  }
});

// Ver detalle de una reserva (paso previo a la compra)
router.get('/reservas/:id', requireAuth, (req, res) => {
  const reserva = Reservation.findById(req.params.id);
  if (!reserva || reserva.userId !== req.session.userId) {
    req.flash('error', 'Reserva no encontrada.');
    return res.redirect('/dashboard');
  }
  const vuelos = reserva.flightIds.map(id => Flight.findById(id));
  const total = vuelos.reduce((sum, v) => sum + (v ? v.tarifa : 0), 0);
  res.render('bookings/detalle', { titulo: 'Detalle de reserva', reserva, vuelos, total });
});

router.get('/reservas', requireAuth, (req, res) => {
  const reservas = Reservation.findByUser(req.session.userId).map(r => ({
    ...r,
    vuelos: r.flightIds.map(id => Flight.findById(id))
  }));
  res.render('bookings/lista', { titulo: 'Mis reservas', reservas });
});

router.post('/reservas/:id/cancelar', requireAuth, (req, res) => {
  const reserva = Reservation.findById(req.params.id);
  if (reserva && reserva.userId === req.session.userId) {
    Reservation.cancel(req.params.id);
    req.flash('success', 'Reserva cancelada.');
  }
  res.redirect('/reservas');
});

// R3: Formulario y confirmacion de compra (SIMULACION, sin cargos reales)
router.get('/compra/:reservationId', requireAuth, (req, res) => {
  const reserva = Reservation.findById(req.params.reservationId);
  if (!reserva || reserva.userId !== req.session.userId) {
    req.flash('error', 'Reserva no encontrada.');
    return res.redirect('/dashboard');
  }
  const vuelos = reserva.flightIds.map(id => Flight.findById(id));
  const total = vuelos.reduce((sum, v) => sum + (v ? v.tarifa : 0), 0);
  const user = User.findById(req.session.userId);
  res.render('bookings/comprar', { titulo: 'Confirmar compra', reserva, vuelos, total, user });
});

router.post('/compra/:reservationId', requireAuth, async (req, res) => {
  const reserva = Reservation.findById(req.params.reservationId);
  if (!reserva || reserva.userId !== req.session.userId) {
    req.flash('error', 'Reserva no encontrada.');
    return res.redirect('/dashboard');
  }

  const user = User.findById(req.session.userId);
  const { tarjeta, entrega } = req.body;
  const numeroTarjeta = tarjeta || user.tarjeta;

  if (!numeroTarjeta) {
    req.flash('error', 'Debes proveer un numero de tarjeta (simulado) para completar la compra.');
    return res.redirect(`/compra/${reserva.id}`);
  }

  const compra = Purchase.create({
    reservationId: reserva.id,
    userId: user.id,
    flightIds: reserva.flightIds,
    tarjeta: numeroTarjeta,
    entrega
  });

  Reservation.cancel; // no-op placeholder (se deja la reserva como historial)
  require('../data/db').get('reservations').find({ id: reserva.id }).assign({ estado: 'Comprada' }).write();

  // R9: Enviar confirmacion al correo del usuario (simulado con Ethereal)
  const previewUrl = await enviarConfirmacionCompra({
    destinatario: user.email,
    nombre: user.nombre,
    codigo: compra.codigo,
    total: compra.total,
    entrega: compra.entrega
  });

  res.render('bookings/confirmacion', {
    titulo: 'Compra confirmada',
    compra,
    previewUrl
  });
});

module.exports = router;
