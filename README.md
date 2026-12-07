# Mail MicroService (mail-ms)

Envía correos cuando pasan cosas en el sistema. Solo **escucha** eventos de NATS
(`@EventPattern`), así que si está caído el resto del sistema sigue funcionando.

| Evento | Quién lo emite | Correo |
|---|---|---|
| `user.registered` | auth-ms | Bienvenida |
| `order.created` | orders-ms | Orden apartada, con botón para pagar |
| `order.paid` | orders-ms | Pago confirmado con los códigos de boleto |
| `order.status.changed` | orders-ms | Cambio de estado (en proceso, entregada, cancelada) |

## Development pasos

1. `npm install`
2. `cp .env.template .env`
3. Configura SMTP **o déjalo vacío**: sin `SMTP_HOST` se crea una cuenta de prueba de
   [Ethereal](https://ethereal.email) y en consola aparece un link para ver cada correo.
   Para Gmail usa una *contraseña de aplicación* (`smtp.gmail.com`, puerto 465, `SMTP_SECURE=true`).
4. Tener NATS levantado
5. `npm run start:dev`
