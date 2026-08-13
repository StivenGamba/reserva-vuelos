// src/middleware/auth.js

const SESSION_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutos (R8)

// Bloquea el paso si el usuario no ha iniciado sesion
function requireAuth(req, res, next) {
  // --- LOG TEMPORAL DE DIAGNOSTICO ---
  console.log('[requireAuth]', req.method, req.originalUrl,
    '| session.id:', req.sessionID,
    '| session.userId:', req.session.userId,
    '| session completa:', JSON.stringify(req.session));
  // --- FIN LOG TEMPORAL ---

  if (!req.session.userId) {
    req.flash('error', 'Debes iniciar sesion para continuar.');
    return res.redirect('/login');
  }
  next();
}

// Controla la inactividad: si pasan mas de 15 min sin actividad, cierra la sesion (R8)
function activityTimeout(req, res, next) {
  if (req.session.userId) {
    const ahora = Date.now();
    const ultima = req.session.lastActivity || ahora;

    if (ahora - ultima > SESSION_TIMEOUT_MS) {
      req.session.destroy(() => {
        return res.redirect('/login?timeout=1');
      });
      return;
    }
    req.session.lastActivity = ahora;
  }
  next();
}

// Evita que un usuario ya logueado vuelva a ver login/registro
function redirectIfAuth(req, res, next) {
  if (req.session.userId) {
    return res.redirect('/dashboard');
  }
  next();
}

module.exports = { requireAuth, activityTimeout, redirectIfAuth, SESSION_TIMEOUT_MS };
