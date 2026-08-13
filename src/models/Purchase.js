// src/models/Purchase.js
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const Flight = require('./Flight');

const Purchase = {
  findById(id) {
    return db.get('purchases').find({ id }).value();
  },

  findByUser(userId) {
    return db.get('purchases').filter({ userId }).value();
  },

  // R3: compra de billetes (SIMULACION, no se genera ningun recargo real)
  create({ reservationId, userId, flightIds, tarjeta, entrega }) {
    const total = flightIds
      .map(id => Flight.findById(id))
      .reduce((sum, v) => sum + (v ? v.tarifa : 0), 0);

    const compra = {
      id: uuidv4(),
      reservationId,
      userId,
      tarjeta: tarjeta ? `**** **** **** ${tarjeta.slice(-4)}` : null, // solo se guarda enmascarada
      total,
      entrega: entrega === 'aeropuerto' ? 'Recoger en mostrador del aeropuerto' : 'Envio simulado al cliente',
      codigo: uuidv4().split('-')[0].toUpperCase(), // codigo de reserva/billete
      fecha: new Date().toISOString()
    };
    db.get('purchases').push(compra).write();
    return compra;
  }
};

module.exports = Purchase;
