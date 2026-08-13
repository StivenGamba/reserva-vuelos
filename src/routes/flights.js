// src/routes/flights.js
const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const db = require('../data/db');
const { requireAuth } = require('../middleware/auth');

// Lista de ciudades y aerolineas para poblar los selects del formulario
function opcionesBusqueda() {
  const vuelos = db.get('flights').value();
  const ciudades = [...new Set(vuelos.flatMap(v => [v.origen, v.destino]))].sort();
  const aerolineas = [...new Set(vuelos.map(v => v.aerolinea))].sort();
  return { ciudades, aerolineas };
}

// Formulario de consulta (R1)
router.get('/vuelos', requireAuth, (req, res) => {
  res.render('flights/buscar', { titulo: 'Consultar vuelos', ...opcionesBusqueda() });
});

// R5: Consulta por tarifas (ordenado por costo)
router.get('/vuelos/tarifas', requireAuth, (req, res) => {
  const { origen, destino, fecha } = req.query;
  const resultados = Flight.search({ origen, destino, fecha, orden: 'tarifa' });
  res.render('flights/resultados', {
    titulo: 'Tarifas de vuelos',
    resultados,
    tipoConsulta: 'tarifas',
    criterios: req.query
  });
});

// Consulta por horarios (ordenado por hora de salida)
router.get('/vuelos/horarios', requireAuth, (req, res) => {
  const { origen, destino, fecha } = req.query;
  const resultados = Flight.search({ origen, destino, fecha, orden: 'horario' });
  res.render('flights/resultados', {
    titulo: 'Horarios de vuelos',
    resultados,
    tipoConsulta: 'horarios',
    criterios: req.query
  });
});

// R6: Informacion / estado de vuelo (asientos disponibles, si esta en hora, etc.)
router.get('/vuelos/informacion', requireAuth, (req, res) => {
  const { origen, destino, fecha, categoria, aerolinea, soloDirectos } = req.query;
  const resultados = Flight.search({
    origen, destino, fecha, categoria, aerolinea,
    soloDirectos: soloDirectos === 'on'
  });
  res.render('flights/resultados', {
    titulo: 'Informacion de vuelos',
    resultados,
    tipoConsulta: 'informacion',
    criterios: req.query
  });
});

module.exports = router;
