import { env } from '../config/env.js';

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

export function sanitizeHeaderText(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

export async function notifyNewContactMessage({ nombre, email, mensaje }, options = {}) {
  const {
    apiKey = env.resendApiKey,
    to = env.contactNotifyEmail,
    from = env.contactNotifyFrom,
    fetchImpl = fetch,
  } = options;

  if (!apiKey || !to) {
    return { sent: false, reason: 'not_configured' };
  }

  const safeSubjectName = sanitizeHeaderText(nombre).slice(0, 80) || 'Visitante';
  const subject = `Nuevo mensaje del portafolio — ${safeSubjectName}`;

  const text = [
    'Has recibido un nuevo mensaje desde el formulario de contacto de tu portafolio.',
    '',
    `Nombre: ${nombre}`,
    `Correo: ${email}`,
    '',
    'Mensaje:',
    mensaje,
    '',
    'Nota: puedes responder directamente a este correo para contestarle al remitente.',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="margin: 0 0 12px; font-size: 18px; color: #0f172a;">Nuevo mensaje del portafolio</h2>
      <p style="margin: 0 0 6px; font-size: 14px;"><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
      <p style="margin: 0 0 16px; font-size: 14px;"><strong>Correo:</strong> ${escapeHtml(email)}</p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; font-size: 14px; line-height: 1.6;">
        ${escapeHtml(mensaje).replace(/\n/g, '<br />')}
      </div>
      <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
        Puedes responder directamente a este correo para contestarle al remitente.
      </p>
    </div>
  `.trim();

  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error(`[notification] Resend respondió HTTP ${response.status}`);
      return { sent: false, status: response.status };
    }

    return { sent: true };
  } catch (err) {
    console.error(`[notification] No se pudo enviar alerta de contacto: ${err.message}`);
    return { sent: false, reason: 'network_error' };
  }
}
