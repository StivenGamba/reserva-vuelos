// src/data/seed.js
// Ejecutar con: node src/data/seed.js
// Genera vuelos de ejemplo para los proximos 10 dias, con 1-2 vuelos por ruta
// cada dia. Esto facilita probar busquedas por fecha especifica sin tener
// que adivinar en que dia si hay vuelos (antes las fechas eran 100% al azar
// dentro de 30 dias, lo que hacia casi imposible acertar una fecha con datos).
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const ciudades = ['Bogota', 'Medellin', 'Cali', 'Cartagena', 'Barranquilla'];
const aerolineas = ['Avianca', 'LATAM', 'Wingo', 'JetSmart', 'Satena'];
const categorias = ['Economica', 'Ejecutiva', 'Primera Clase'];
const DIAS_A_GENERAR = 10; // hoy + los proximos 10 dias

function horaAleatoria() {
  const h = String(Math.floor(Math.random() * 24)).padStart(2, '0');
  const m = String(Math.floor(Math.random() * 60)).padStart(2, '0');
  return `${h}:${m}`;
}

function sumarMinutos(hora, minutos) {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m + minutos;
  const hh = String(Math.floor((total / 60) % 24)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

// Genera la lista de fechas: hoy, mañana, pasado mañana... por DIAS_A_GENERAR dias
function fechasDisponibles() {
  const hoy = new Date();
  const fechas = [];
  for (let i = 0; i < DIAS_A_GENERAR; i++) {
    const f = new Date(hoy.getTime() + i * 24 * 60 * 60 * 1000);
    fechas.push(f.toISOString().split('T')[0]);
  }
  return fechas;
}

const vuelos = [];
const fechas = fechasDisponibles();

for (const origen of ciudades) {
  for (const destino of ciudades) {
    if (origen === destino) continue;

    for (const fecha of fechas) {
      // 1 o 2 vuelos para esta ruta en este dia especifico
      const cantidad = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < cantidad; i++) {
        const horaSalida = horaAleatoria();
        const duracion = 45 + Math.floor(Math.random() * 90); // 45-135 min
        vuelos.push({
          id: uuidv4(),
          aerolinea: aerolineas[Math.floor(Math.random() * aerolineas.length)],
          origen,
          destino,
          fecha,
          horaSalida,
          horaLlegada: sumarMinutos(horaSalida, duracion),
          tarifa: 120000 + Math.floor(Math.random() * 480000), // COP
          asientosDisponibles: 5 + Math.floor(Math.random() * 40),
          categoria: categorias[Math.floor(Math.random() * categorias.length)],
          directo: Math.random() > 0.3,
          estado: 'A tiempo'
        });
      }
    }
  }
}

db.set('flights', vuelos).write();
console.log(`Se generaron ${vuelos.length} vuelos de ejemplo (proximos ${DIAS_A_GENERAR} dias) en src/data/db.json`);
console.log(`Fechas disponibles: ${fechas[0]} a ${fechas[fechas.length - 1]}`);