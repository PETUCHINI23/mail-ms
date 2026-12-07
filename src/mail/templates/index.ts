import { envs } from 'src/config';
import {
  OrderCreatedEvent,
  OrderItemPayload,
  OrderPaidEvent,
  OrderStatusChangedEvent,
  UserRegisteredEvent,
} from '../interfaces/events.interface';
import { button, escapeHtml, formatDate, layout, money } from './layout';

export interface MailContent {
  subject: string;
  html: string;
  text: string;
}

const shortId = (id: string) => id.slice(0, 8).toUpperCase();

const itemsTable = (items: OrderItemPayload[], currency: string) => `
  <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:12px 0;">
    ${items
      .map(
        (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee;">
          <strong>${escapeHtml(item.eventTitle)}</strong><br/>
          <span style="color:#5b5873;font-size:13px;">${formatDate(item.eventDate)}</span>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;">
          ${item.quantity} × ${money(item.price, currency)}
        </td>
      </tr>`,
      )
      .join('')}
  </table>`;

/** Un código por boleto: ARES-<orden>-<n> */
const ticketCodes = (order: OrderPaidEvent) => {
  const codes: string[] = [];
  let n = 1;
  for (const item of order.orderItems) {
    for (let i = 0; i < item.quantity; i++) {
      codes.push(
        `ARES-${shortId(order.id)}-${String(n++).padStart(2, '0')} · ${item.eventTitle}`,
      );
    }
  }
  return codes;
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente de pago',
  PAID: 'Pagada',
  PROCESSING: 'En proceso',
  DELIVERED: 'Boletos entregados',
  CANCELLED: 'Cancelada',
};

export const welcomeTemplate = (user: UserRegisteredEvent): MailContent => ({
  subject: '¡Bienvenido a ARES Tickets!',
  text: `Hola ${user.name}, tu cuenta quedó lista. Explora eventos en ${envs.frontendUrl}`,
  html: layout(
    `¡Hola, ${user.name}!`,
    `<p>Tu cuenta en ARES Tickets quedó lista. Ya puedes comprar boletos para conciertos,
       obras de teatro, partidos y más.</p>
     <p style="margin:24px 0;">${button(`${envs.frontendUrl}/`, 'Ver eventos')}</p>`,
  ),
});

export const orderCreatedTemplate = (
  order: OrderCreatedEvent,
): MailContent => ({
  subject: `Orden ${shortId(order.id)} creada: completa tu pago`,
  text: `Tu orden ${order.id} por ${money(order.totalAmount, order.currency)} está pendiente de pago.`,
  html: layout(
    'Tu orden está apartada',
    `<p>Hola ${escapeHtml(order.customerName)}, registramos tu orden
       <strong>#${shortId(order.id)}</strong>. Completa el pago para confirmar tus boletos.</p>
     ${itemsTable(order.orderItems, order.currency)}
     <p style="font-size:18px;"><strong>Total: ${money(order.totalAmount, order.currency)}</strong></p>
     <p style="margin:24px 0;">
       ${button(order.paymentUrl ?? `${envs.frontendUrl}/orders/${order.id}`, 'Pagar ahora')}
     </p>`,
  ),
});

export const orderPaidTemplate = (order: OrderPaidEvent): MailContent => {
  const codes = ticketCodes(order);
  return {
    subject: `¡Pago confirmado! Tus boletos de la orden ${shortId(order.id)}`,
    text: `Pago confirmado. Boletos:\n${codes.join('\n')}`,
    html: layout(
      '¡Pago confirmado! 🎟️',
      `<p>Gracias ${escapeHtml(order.customerName)}, recibimos tu pago de
         <strong>${money(order.totalAmount, order.currency)}</strong>.</p>
       ${itemsTable(order.orderItems, order.currency)}
       <h3 style="margin:24px 0 8px;">Tus boletos (${codes.length})</h3>
       <ul style="padding-left:18px;font-family:monospace;font-size:13px;">
         ${codes.map((code) => `<li style="margin:4px 0;">${escapeHtml(code)}</li>`).join('')}
       </ul>
       <p style="margin:24px 0;">
         ${button(`${envs.frontendUrl}/orders/${order.id}`, 'Ver mi orden')}
         &nbsp;
         <a href="${order.receiptUrl}" style="color:#25225a;">Recibo de Stripe</a>
       </p>`,
    ),
  };
};

export const orderStatusTemplate = (
  order: OrderStatusChangedEvent,
): MailContent => {
  const label = STATUS_LABELS[order.status] ?? order.status;
  return {
    subject: `Tu orden ${shortId(order.id)} ahora está: ${label}`,
    text: `La orden ${order.id} cambió de ${order.previousStatus} a ${order.status}.`,
    html: layout(
      'Actualización de tu orden',
      `<p>Hola ${escapeHtml(order.customerName)}, tu orden
         <strong>#${shortId(order.id)}</strong> cambió de estado:</p>
       <p style="font-size:18px;">
         <span style="color:#5b5873;text-decoration:line-through;">
           ${STATUS_LABELS[order.previousStatus] ?? order.previousStatus}
         </span>
         &nbsp;→&nbsp;<strong>${label}</strong>
       </p>
       <p style="margin:24px 0;">${button(`${envs.frontendUrl}/orders/${order.id}`, 'Ver mi orden')}</p>`,
    ),
  };
};
