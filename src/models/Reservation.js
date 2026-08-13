// src/models/Reservation.js
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const Flight = require('./Flight');

const Reservation = {
  findById(id) {
    return db.get('reservations').find({ id }).value();
  },

  findByUser(userId) {
    return db.get('reservations').filter({ userId }).value();
  },

  // R2: reservar itinerario (uno o mas vuelos), para uno o mas pasajeros, asientos opcionales
  create({ userId, flightIds, pasajeros, asientos }) {
    // Verifica disponibilidad y descuenta asientos de cada vuelo del itinerario
    for (const flightId of flightIds) {
      const ok = Flight.reserveSeats(flightId, pasajeros);
      if (!ok) {
        throw new Error('No hay suficientes asientos disponibles en uno de los vuelos seleccionados.');
      }
    }

    const nuevaReserva = {
      id: uuidv4(),
      userId,
      flightIds,
      pasajeros,
      asientos: asientos || null, // opcional, ej: ['12A','12B']
      estado: 'Reservado',
      fecha: new Date().toISOString()
    };
    db.get('reservations').push(nuevaReserva).write();
    return nuevaReserva;
  },

  cancel(id) {
    db.get('reservations').find({ id }).assign({ estado: 'Cancelada' }).write();
  }
};

module.exports = Reservation;
