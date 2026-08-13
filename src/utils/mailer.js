// src/utils/mailer.js
// R9: Al comprar un billete se debe enviar confirmacion al correo del usuario.
// Usamos una cuenta de prueba de Ethereal (https://ethereal.email) para SIMULAR el envio
// sin necesidad de credenciales reales. Cada correo genera un link de vista previa.

const nodemailer = require('nodemailer');

let transporterPromise = null;

function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = nodemailer.createTestAccount().then(testAccount => {
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    });
  }
  return transporterPromise;
}

async function enviarConfirmacionCompra({ destinatario, nombre, codigo, total, entrega }) {
  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: '"Reserva de Vuelos" <no-reply@reservavuelos.test>',
      to: destinatario,
      subject: `Confirmacion de compra - Codigo ${codigo}`,
      text: `Hola ${nombre},\n\nTu compra fue confirmada.\nCodigo: ${codigo}\nTotal: $${total.toLocaleString('es-CO')} COP\nEntrega: ${entrega}\n\n(Este es un correo simulado, no se realizo ningun cargo real).`,
      html: `<p>Hola <strong>${nombre}</strong>,</p>
             <p>Tu compra fue confirmada.</p>
             <ul>
               <li><strong>Codigo:</strong> ${codigo}</li>
               <li><strong>Total:</strong> $${total.toLocaleString('es-CO')} COP</li>
               <li><strong>Entrega:</strong> ${entrega}</li>
             </ul>
             <p><em>Este es un correo simulado (Ethereal), no se realizo ningun cargo real.</em></p>`
    });

    // Ethereal genera una URL para "ver" el correo enviado (util para la demo/sustentacion)
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log('Correo simulado enviado. Vista previa:', previewUrl);
    return previewUrl;
  } catch (err) {
    console.error('Error enviando correo simulado:', err.message);
    return null;
  }
}

module.exports = { enviarConfirmacionCompra };
