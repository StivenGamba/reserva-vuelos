// src/routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { requireAuth, redirectIfAuth } = require('../middleware/auth');

// Terminal de Servicio de Reserva: pantalla de bienvenida
router.get('/', (req, res) => {
  res.render('welcome', { titulo: 'Bienvenido' });
});

// --- Registro (R7) ---
router.get('/registro', redirectIfAuth, (req, res) => {
  res.render('auth/registro', { titulo: 'Registro de usuario' });
});

router.post('/registro', redirectIfAuth, async (req, res) => {
  try {
    const { nombre, email, password, confirmarPassword, tarjeta } = req.body;

    if (!nombre || !email || !password) {
      req.flash('error', 'Nombre, correo y contraseña son obligatorios.');
      return res.redirect('/registro');
    }
    if (password !== confirmarPassword) {
      req.flash('error', 'Las contraseñas no coinciden.');
      return res.redirect('/registro');
    }
    if (password.length < 6) {
      req.flash('error', 'La contraseña debe tener al menos 6 caracteres.');
      return res.redirect('/registro');
    }

    await User.create({ nombre, email, password, tarjeta });
    req.flash('success', 'Registro exitoso. Ahora puedes iniciar sesion.');
    res.redirect('/login');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/registro');
  }
});

// --- Login (R4) ---
router.get('/login', redirectIfAuth, (req, res) => {
  const timeout = req.query.timeout === '1';
  res.render('auth/login', { titulo: 'Iniciar sesion', timeout });
});

router.post('/login', redirectIfAuth, async (req, res) => {
  const { email, password } = req.body;
  const user = User.findByEmail(email || '');

  if (!user) {
    req.flash('error', 'Correo o contraseña incorrectos.');
    return res.redirect('/login');
  }

  const valido = await User.validatePassword(user, password || '');
  if (!valido) {
    req.flash('error', 'Correo o contraseña incorrectos.');
    return res.redirect('/login');
  }

  req.session.userId = user.id;
  req.session.lastActivity = Date.now();
  res.redirect('/dashboard');
});

// --- Logout ---
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

// --- Dashboard / menu de usuario ---
router.get('/dashboard', requireAuth, (req, res) => {
  const user = User.findById(req.session.userId);
  res.render('dashboard', { titulo: 'Mi cuenta', user });
});

// --- Leer / modificar / cancelar registro propio ---
router.get('/cuenta', requireAuth, (req, res) => {
  const user = User.findById(req.session.userId);
  res.render('auth/cuenta', { titulo: 'Mi registro', user });
});

router.post('/cuenta', requireAuth, (req, res) => {
  const { nombre, tarjeta } = req.body;
  User.update(req.session.userId, { nombre, tarjeta });
  req.flash('success', 'Datos actualizados correctamente.');
  res.redirect('/cuenta');
});

router.post('/cuenta/eliminar', requireAuth, (req, res) => {
  User.delete(req.session.userId);
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = router;
