// Plantillas HTML sencillas con estilos en línea (los clientes de correo
// ignoran casi todo el CSS externo).

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const money = (amount: number, currency = 'mxn') =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);

export const formatDate = (date: string | Date | null) =>
  date
    ? new Intl.DateTimeFormat('es-MX', {
        dateStyle: 'full',
        timeStyle: 'short',
        timeZone: 'America/Monterrey',
      }).format(new Date(date))
    : '';

export const button = (href: string, label: string) => `
  <a href="${href}" style="display:inline-block;background:#f2a900;color:#1a1830;
     text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700;">
    ${escapeHtml(label)}
  </a>`;

export const layout = (title: string, body: string) => `<!doctype html>
<html lang="es">
  <body style="margin:0;background:#f5f4fa;font-family:Helvetica,Arial,sans-serif;color:#1a1830;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center" style="padding:32px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
               style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;">
          <tr><td style="background:#17153b;padding:20px 28px;border-bottom:5px solid #f2a900;">
            <span style="color:#f5f4fa;font-size:22px;font-weight:800;">ARES Tickets</span>
          </td></tr>
          <tr><td style="padding:28px;">
            <h1 style="margin:0 0 16px;font-size:22px;">${escapeHtml(title)}</h1>
            ${body}
          </td></tr>
          <tr><td style="padding:18px 28px;background:#ecebf6;font-size:12px;color:#5b5873;">
            Este correo se generó automáticamente por el microservicio mail-ms. No respondas a este mensaje.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
