// src/models/User.js
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');

const SALT_ROUNDS = 10;

const User = {
  findByEmail(email) {
    return db.get('users').find({ email: email.toLowerCase().trim() }).value();
  },

  findById(id) {
    return db.get('users').find({ id }).value();
  },

  async create({ nombre, email, password, tarjeta }) {
    const existente = User.findByEmail(email);
    if (existente) {
      throw new Error('Ya existe una cuenta registrada con ese correo.');
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const nuevoUsuario = {
      id: uuidv4(),
      nombre,
      email: email.toLowerCase().trim(),
      passwordHash,
      tarjeta: tarjeta || null, // numero de tarjeta simulado (opcional en registro)
      createdAt: new Date().toISOString()
    };
    db.get('users').push(nuevoUsuario).write();
    return nuevoUsuario;
  },

  async validatePassword(user, password) {
    return bcrypt.compare(password, user.passwordHash);
  },

  update(id, cambios) {
    db.get('users').find({ id }).assign(cambios).write();
    return User.findById(id);
  },

  delete(id) {
    db.get('users').remove({ id }).write();
  }
};

module.exports = User;
