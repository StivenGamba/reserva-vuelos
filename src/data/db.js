// src/data/db.js
// Base de datos ligera basada en archivo JSON (lowdb v1 - API sincrona)
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

// Estructura inicial de la base de datos
db.defaults({
  users: [],       // { id, nombre, email, passwordHash, tarjeta, createdAt }
  flights: [],      // { id, aerolinea, origen, destino, fecha, horaSalida, horaLlegada,
                    //   tarifa, asientosDisponibles, categoria, directo, estado }
  reservations: [], // { id, userId, flightIds: [], pasajeros, fecha, estado, asientos }
  purchases: []     // { id, reservationId, userId, tarjeta, total, fecha, entrega, codigo }
}).write();

module.exports = db;
