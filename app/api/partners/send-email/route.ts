import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

function getEmailProviderStatus() {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom =
    process.env.PARTNERS_EMAIL_FROM?.trim() ||
    process.env.RESEND_FROM_EMAIL?.trim() ||
    '';
  const webhookSecretConfigured = Boolean(process.env.RESEND_WEBHOOK_SECRET?.trim());

  if (resendKey) {
    return {
      configured: Boolean(resendFrom),
      provider: 'resend' as const,
      from: resendFrom || null,
      missingFrom: !resendFrom,
      webhookSecretConfigured,
    };
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpFrom =
    process.env.PARTNERS_EMAIL_FROM?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    smtpUser ||
    '';

  if (smtpHost && smtpUser && smtpPass) {
    return {
      configured: true,
      provider: 'smtp' as const,
      from: smtpFrom || null,
      missingFrom: false,
      webhookSecretConfigured,
    };
  }

  return {
    configured: false,
    provider: 'none' as const,
    from: null,
    missingFrom: false,
    webhookSecretConfigured,
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Convertit le texte brut en HTML minimaliste (aspect email personnel B2B).
 * Indispensable pour que Resend injecte le pixel d'ouverture et le suivi de clics.
 */
function textToSimpleHtml(text: string): string {
  const paragraphs = text
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const escaped = escapeHtml(block)
        .replace(
          /(https?:\/\/[^\s<)]+)/g,
          '<a href="$1" style="color:#5B21B6;text-decoration:underline;">$1</a>'
        )
        .replace(/\n/g, '<br/>');
      return `<p style="margin:0 0 14px 0;line-height:1.55;">${escaped}</p>`;
    })
    .join('');

  return `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;color:#0F172A;margin:0;padding:0;">${paragraphs}</body></html>`;
}

export async function GET() {
  return NextResponse.json(getEmailProviderStatus());
}

interface SendEmailPayload {
  leadId?: string;
  to?: string;
  subject?: string;
  text?: string;
  replyTo?: string;
  senderName?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SENDING_DOMAIN = 'ozirus.agency';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as SendEmailPayload;
    const leadId = (body.leadId || '').trim();
    const to = (body.to || '').trim();
    const subject = (body.subject || '').trim();
    const text = (body.text || '').trim();
    const replyTo = (body.replyTo || '').trim();
    const senderName = (body.senderName || 'Ozirus Agency').trim();

    if (!to || !EMAIL_RE.test(to)) {
      return NextResponse.json({ error: 'Adresse email destinataire invalide.' }, { status: 400 });
    }
    if (!subject || !text) {
      return NextResponse.json({ error: 'Objet et corps du message requis.' }, { status: 400 });
    }

    const status = getEmailProviderStatus();
    if (!status.configured) {
      return NextResponse.json(
        {
          error:
            status.provider === 'resend' && status.missingFrom
              ? 'RESEND_API_KEY détectée mais PARTNERS_EMAIL_FROM (ou RESEND_FROM_EMAIL) est manquant.'
              : 'Envoi automatique non configuré. Ajoutez RESEND_API_KEY + PARTNERS_EMAIL_FROM dans .env.local (et Vercel).',
          code: 'EMAIL_NOT_CONFIGURED',
        },
        { status: 503 }
      );
    }

    // Adresse d'envoi = celle configurée (jamais fournie par le navigateur) ; seul le nom affiché
    // suit le setter. Avec Resend, elle doit être sur le domaine vérifié ozirus.agency.
    const fromAddress = (status.from?.match(/<([^>]+)>/)?.[1] || status.from || '').trim().toLowerCase();
    if (status.provider === 'resend' && !fromAddress.endsWith(`@${SENDING_DOMAIN}`)) {
      return NextResponse.json(
        { error: `Adresse d'envoi refusée (${fromAddress || 'vide'}) : elle doit être en @${SENDING_DOMAIN}.`, code: 'EMAIL_BAD_FROM' },
        { status: 503 }
      );
    }
    const displayName = senderName.replace(/["<>\r\n]/g, '').trim() || 'Ozirus Agency';
    const formattedFrom = `"${displayName}" <${fromAddress}>`;
    const html = textToSimpleHtml(text);

    if (status.provider === 'resend') {
      const tags: { name: string; value: string }[] = [{ name: 'app', value: 'ozirus-partners' }];
      // Resend n'accepte que ASCII alphanumérique, _ et - dans les tags
      const safeLeadId = leadId.replace(/[^a-zA-Z0-9_-]/g, '');
      if (safeLeadId) {
        tags.push({ name: 'leadId', value: safeLeadId });
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: formattedFrom,
          to: [to],
          subject,
          text,
          html,
          tags,
          ...(replyTo && EMAIL_RE.test(replyTo) ? { reply_to: replyTo } : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.message || data?.error || `Erreur Resend (${res.status})` },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: 'resend',
        messageId: data?.id || null,
      });
    }

    // SMTP via nodemailer
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: formattedFrom,
      to,
      subject,
      text,
      html,
      ...(replyTo && EMAIL_RE.test(replyTo) ? { replyTo } : {}),
    });

    return NextResponse.json({
      ok: true,
      provider: 'smtp',
      messageId: info.messageId || null,
    });
  } catch (err) {
    console.error('[partners/send-email]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur lors de l'envoi de l'email." },
      { status: 500 }
    );
  }
}
