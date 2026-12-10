/**
 * Envoi d'e-mails côté serveur (formulaire de contact, réservations).
 * Mêmes variables que l'outil Partenaires (app/api/partners/send-email) :
 *  - Resend : RESEND_API_KEY + RESEND_FROM_EMAIL (ou PARTNERS_EMAIL_FROM)
 *  - sinon SMTP : SMTP_HOST, SMTP_USER, SMTP_PASS (+ SMTP_PORT, SMTP_SECURE, SMTP_FROM)
 * Boîte de réception d'Ozirus : CONTACT_EMAIL_TO, par défaut wilfried@ozirus.agency.
 * Ne jamais importer côté client.
 */
import nodemailer from 'nodemailer';

export const OZIRUS_INBOX = process.env.CONTACT_EMAIL_TO?.trim() || 'wilfried@ozirus.agency';

export type Mail = { to: string; subject: string; text: string; replyTo?: string };
export type MailResult = { ok: true; provider: 'resend' | 'smtp' } | { ok: false; error: string; notConfigured?: boolean };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function provider() {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom = process.env.RESEND_FROM_EMAIL?.trim() || process.env.PARTNERS_EMAIL_FROM?.trim();
  if (resendKey && resendFrom) return { kind: 'resend' as const, from: resendFrom };
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    return { kind: 'smtp' as const, from: process.env.SMTP_FROM?.trim() || process.env.PARTNERS_EMAIL_FROM?.trim() || SMTP_USER };
  }
  return null;
}

export const mailerConfigured = () => provider() !== null;

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function toHtml(text: string) {
  const body = text
    .trim()
    .split(/\n{2,}/)
    .map(p => `<p style="margin:0 0 14px;line-height:1.55">${escapeHtml(p).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#7967FF">$1</a>').replace(/\n/g, '<br/>')}</p>`)
    .join('');
  return `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;color:#0F172A">${body}</body></html>`;
}

export async function sendMail(mail: Mail): Promise<MailResult> {
  const p = provider();
  if (!p) return { ok: false, notConfigured: true, error: 'Envoi d’e-mails non configuré (RESEND_API_KEY + RESEND_FROM_EMAIL, ou SMTP_*).' };
  const from = p.from.includes('<') ? p.from : `Ozirus <${p.from}>`;
  const replyTo = mail.replyTo && EMAIL_RE.test(mail.replyTo) ? mail.replyTo : undefined;
  try {
    if (p.kind === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: toHtml(mail.text), ...(replyTo ? { reply_to: replyTo } : {}) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, error: data?.message || `Erreur Resend (${res.status})` };
      }
      return { ok: true, provider: 'resend' };
    }
    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({ from, to: mail.to, subject: mail.subject, text: mail.text, html: toHtml(mail.text), ...(replyTo ? { replyTo } : {}) });
    return { ok: true, provider: 'smtp' };
  } catch (error) {
    console.error('[mailer]', error);
    return { ok: false, error: 'Échec de l’envoi de l’e-mail.' };
  }
}
