# Sistema de Reserva de Vuelos — Prueba Tecnica InTouch CX

Aplicativo web que permite registrarse, consultar vuelos (por horario, tarifa e
informacion), reservar itinerarios y simular la compra de billetes aereos.

## Stack

- Node.js + Express
- EJS (vistas)
- lowdb (base de datos en archivo JSON, sin necesidad de instalar un motor de BD)
- bcrypt (cifrado de contraseñas)
- express-session (autenticacion + timeout de inactividad de 15 min, R8)
- nodemailer + Ethereal (envio de correo de confirmacion SIMULADO, R9)

## Instalacion

```bash
npm install
```

## Generar datos de ejemplo (vuelos)

```bash
node src/data/seed.js
```

Esto crea `src/data/db.json` con vuelos de ejemplo entre 5 ciudades colombianas
(Bogota, Medellin, Cali, Cartagena, Barranquilla). Puedes volver a correrlo
cuando quieras para regenerar los vuelos.

## Correr el proyecto

```bash
npm start
```

o en modo desarrollo (recarga automatica):

```bash
npm run dev
```

Luego abre: http://localhost:3000

## Flujo de uso

1. Registrate en `/registro`.
2. Inicia sesion en `/login`.
3. Desde el menu (`/dashboard`) puedes:
   - Consultar vuelos (`/vuelos`) por horario, tarifa o informacion.
   - Reservar un vuelo desde los resultados de busqueda.
   - Ver tus reservas (`/reservas`) y proceder a comprar.
   - Comprar (simulado) y recibir un correo de confirmacion (se muestra
     un link de vista previa de Ethereal, ya que es un correo simulado).
   - Ver/editar/cancelar tu registro (`/cuenta`).

## Requerimientos cubiertos

| Req | Descripcion | Donde |
|-----|-------------|-------|
| R1  | Consultar vuelos disponibles | `/vuelos`, `routes/flights.js` |
| R2  | Reservar vuelos | `POST /reservas`, `models/Reservation.js` |
| R3  | Comprar billetes (simulado) | `/compra/:id`, `models/Purchase.js` |
| R4  | Autenticacion e ingreso | `routes/auth.js` (login/sesion) |
| R5  | Consultar tarifas | `/vuelos/tarifas` |
| R6  | Consultar informacion de vuelos | `/vuelos/informacion` |
| R7  | Registro de usuario | `/registro` |
| R8  | Timeout de 15 min por inactividad | `middleware/auth.js` |
| R9  | Confirmacion de compra por correo | `utils/mailer.js` |

## Integrar la plantilla visual (Colorlib Booking Form V19)

Actualmente las vistas usan Bootstrap 5 por CDN como base funcional. Para
integrar la plantilla descargada de Colorlib:

1. Copia los archivos CSS/JS/imagenes de la plantilla dentro de
   `src/public/` (por ejemplo `src/public/css/`, `src/public/js/`,
   `src/public/images/`).
2. En `src/views/partials/header.ejs`, reemplaza o agrega los `<link>` hacia
   los CSS de la plantilla.
3. Ve copiando las secciones de HTML de la plantilla (el formulario de
   busqueda, las tarjetas de resultados, etc.) dentro de las vistas EJS
   correspondientes (`views/flights/buscar.ejs`, `views/flights/resultados.ejs`,
   etc.), reemplazando el contenido estatico por los `<%= %>` que ya estan
   preparados en cada vista.

## Notas de seguridad y no funcionales

- Las contraseñas se cifran con bcrypt (10 rounds) antes de guardarse.
- La sesion expira tras 15 minutos de inactividad (cookie + verificacion en
  cada request).
- El numero de tarjeta se enmascara al guardarse en el historial de compras.
- No se realiza ningun cargo real; toda la logica de pago es simulada.


## Notas para probar el sistema

Los vuelos de ejemplo (`node src/data/seed.js`) se generan solo para los
**proximos 10 dias** desde la fecha en que se ejecuta el script, con 1-2
vuelos por ruta cada dia. Para obtener resultados de busqueda de forma
confiable:

- **Consulta por horarios / tarifas / informacion:** usa ciudades que
  existan en los datos de ejemplo (Bogota, Medellin, Cali, Cartagena,
  Barranquilla) — el buscador ya las lista en los `<select>`, asi que
  cualquier combinacion origen/destino distinta funciona.
- **Si vas a validar la busqueda por fecha exacta:** primero consulta sin
  fecha (dejando el campo vacio) para ver que vuelos existen en esa ruta, y
  luego repite la busqueda usando una de esas fechas concretas. Usar una
  fecha al azar puede no devolver resultados si ese dia no quedo ningun
  vuelo generado para esa ruta.
- **Si vas a validar el filtro por categoria de asiento o aerolinea:** ten
  en cuenta que el set de datos es pequeño (304 vuelos en total), asi que
  combinar categoria + aerolinea + fecha + ruta al mismo tiempo puede no
  arrojar resultados solo por falta de datos, no porque el filtro este mal.
  Se recomienda validar los filtros de a uno o de a dos a la vez.
- Si necesitas mas variedad de datos para una prueba especifica, puedes
  volver a correr `node src/data/seed.js` (regenera todo con nuevos datos
  aleatorios) o ajustar las constantes al inicio de ese archivo
  (`DIAS_A_GENERAR`, `ciudades`, `aerolineas`, `categorias`).

## Nota conocida: reinicio de nodemon puede cerrar la sesion (Windows)

Durante el desarrollo se detecto que, en algunos equipos con Windows,
`nodemon` (usado por `npm run dev`) puede reiniciar el servidor de forma
inesperada aunque no se haya editado ningun archivo manualmente — muy
probablemente porque el antivirus escanea en tiempo real los archivos del
proyecto justo despues de que Node los lee, lo cual actualiza su fecha de
modificacion y hace que `nodemon` interprete eso como un cambio real.

Como las sesiones de usuario se guardan en memoria (`express-session` con
el store por defecto), **cada reinicio del proceso borra todas las
sesiones activas**, lo que se percibe como un cierre de sesion aleatorio
al navegar.

**Como evitarlo al hacer pruebas:**

```bash
node src/server.js
```

En vez de `npm run dev`. Esto arranca el servidor sin `nodemon`, por lo que
el proceso nunca se reinicia solo y la sesion se mantiene estable durante
toda la prueba. `npm run dev` sigue siendo util mientras se esta
programando (para ver cambios reflejados al guardar), solo no se
recomienda para una demo.

**Solucion definitiva (opcional):** agregar la carpeta del proyecto como
excepcion en el antivirus (en Windows Defender: *Seguridad de Windows >
Proteccion antivirus y contra amenazas > Exclusiones > agregar carpeta*).
Esto deberia eliminar el problema incluso usando `npm run dev`.