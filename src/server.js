// src/server.js
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');

const { activityTimeout } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const flightRoutes = require('./routes/flights');
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Configuracion de vistas ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Middlewares base ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Sesiones (R4 / R8) ---
app.use(session({
  secret: process.env.SESSION_SECRET || 'reserva-vuelos-secret-dev',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 60 * 1000 }
}));

app.use(flash());

// Variables disponibles en todas las vistas
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.isAuth = !!req.session.userId;
  next();
});

// Control de inactividad de 15 min (R8) - se ejecuta en cada request autenticado
app.use(activityTimeout);

// --- Rutas ---
app.use('/', authRoutes);
app.use('/', flightRoutes);
app.use('/', bookingRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('404', { titulo: 'Pagina no encontrada' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
