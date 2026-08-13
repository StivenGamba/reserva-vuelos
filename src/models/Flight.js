// src/models/Flight.js
const db = require('../data/db');

const Flight = {
  findById(id) {
    return db.get('flights').find({ id }).value();
  },

  // R5 / R6 / consulta general (R1): filtra por origen, destino y preferencias opcionales
  search({ origen, destino, fecha, categoria, aerolinea, soloDirectos, orden }) {
    let resultados = db.get('flights').filter(v => {
      let ok = true;
      if (origen) ok = ok && v.origen.toLowerCase() === origen.toLowerCase();
      if (destino) ok = ok && v.destino.toLowerCase() === destino.toLowerCase();
      if (fecha) ok = ok && v.fecha === fecha;
      if (categoria) ok = ok && v.categoria === categoria;
      if (aerolinea) ok = ok && v.aerolinea === aerolinea;
      if (soloDirectos === true) ok = ok && v.directo === true;
      return ok;
    }).value();

    // R... consulta segun tarifas: ordenar por costo
    if (orden === 'tarifa') {
      resultados = resultados.sort((a, b) => a.tarifa - b.tarifa);
    }
    // consulta segun horario: ordenar por hora de salida
    if (orden === 'horario') {
      resultados = resultados.sort((a, b) => a.horaSalida.localeCompare(b.horaSalida));
    }

    return resultados;
  },

  reserveSeats(id, cantidad) {
    const vuelo = Flight.findById(id);
    if (!vuelo || vuelo.asientosDisponibles < cantidad) return false;
    db.get('flights').find({ id }).assign({
      asientosDisponibles: vuelo.asientosDisponibles - cantidad
    }).write();
    return true;
  }
};

module.exports = Flight;
