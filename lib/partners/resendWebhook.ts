import crypto from 'node:crypto';
import type { EmailTrackingEvent, EmailTrackingStatus, PartnerLead } from './types';

export interface ResendWebhookPayload {
  type?: string;
  created_at?: string;
  data?: {
    email_id?: string;
    from?: string;
    to?: string[];
    subject?: string;
    tags?: Record<string, string> | Array<{ name: string; value: string }>;
    click?: { link?: string; timestamp?: string };
    bounce?: { message?: string; type?: string };
  };
}

/**
 * Vérifie la signature Svix utilisée par les webhooks Resend.
 * Format secret : `whsec_<base64>`
 * Headers : `svix-id`, `svix-timestamp`, `svix-signature` (`v1,<base64> ...`)
 */
export function verifyResendWebhookSignature(
  rawBody: string,
  headers: {
    svixId: string | null;
    svixTimestamp: string | null;
    svixSignature: string | null;
  },
  secret: string
): boolean {
  const { svixId, svixTimestamp, svixSignature } = headers;
  if (!svixId || !svixTimestamp || !svixSignature || !secret) return false;

  // Tolérance anti-replay de 5 minutes
  const ts = Number(svixTimestamp);
  if (!Number.isFinite(ts)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > 300) return false;

  const cleanSecret = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const secretBytes = Buffer.from(cleanSecret, 'base64');
  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expectedSig = crypto
    .createHmac('sha256', secretBytes)
    .update(signedContent)
    .digest('base64');

  const candidates = svixSignature
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  for (const candidate of candidates) {
    const [version, sig] = candidate.split(',');
    if (version !== 'v1' || !sig) continue;
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }
  return false;
}

export function extractLeadIdFromTags(
  tags?: Record<string, string> | Array<{ name: string; value: string }>
): string | null {
  if (!tags) return null;
  if (Array.isArray(tags)) {
    const found = tags.find((t) => t.name === 'leadId');
    return found?.value || null;
  }
  return tags.leadId || null;
}

const TRACKING_RANK: Record<EmailTrackingStatus, number> = {
  none: 0,
  sent: 1,
  delivered: 2,
  opened: 3,
  clicked: 4,
  bounced: 5,
  complained: 6,
};

function upgradeTrackingStatus(
  current: EmailTrackingStatus | undefined,
  next: EmailTrackingStatus
): EmailTrackingStatus {
  const cur = current || 'none';
  // bounced / complained prennent toujours le dessus ; sinon on garde le niveau le plus élevé
  if (next === 'bounced' || next === 'complained') return next;
  if (cur === 'bounced' || cur === 'complained') return cur;
  return TRACKING_RANK[next] >= TRACKING_RANK[cur] ? next : cur;
}

/**
 * Calcule le patch Firestore à appliquer sur un lead à réception d'un événement Resend.
 */
export function buildLeadPatchFromResendEvent(
  lead: Partial<PartnerLead>,
  payload: ResendWebhookPayload
): Partial<PartnerLead> | null {
  const eventType = payload.type || '';
  if (!eventType.startsWith('email.')) return null;

  const at = payload.created_at || new Date().toISOString();
  const prevEvents: EmailTrackingEvent[] = Array.isArray(lead.emailEvents) ? lead.emailEvents : [];
  let detail: string | undefined;

  const patch: Partial<PartnerLead> = {};

  switch (eventType) {
    case 'email.sent':
      patch.emailTrackingStatus = upgradeTrackingStatus(lead.emailTrackingStatus, 'sent');
      if (!lead.emailSentAt) patch.emailSentAt = at;
      break;

    case 'email.delivered':
      patch.emailTrackingStatus = upgradeTrackingStatus(lead.emailTrackingStatus, 'delivered');
      patch.emailDeliveredAt = lead.emailDeliveredAt || at;
      break;

    case 'email.opened':
      patch.emailTrackingStatus = upgradeTrackingStatus(lead.emailTrackingStatus, 'opened');
      patch.emailOpenedAt = lead.emailOpenedAt || at;
      patch.lastEmailOpenedAt = at;
      patch.emailOpenCount = (lead.emailOpenCount || 0) + 1;
      break;

    case 'email.clicked':
      detail = payload.data?.click?.link;
      patch.emailTrackingStatus = upgradeTrackingStatus(lead.emailTrackingStatus, 'clicked');
      patch.emailClickedAt = lead.emailClickedAt || at;
      patch.emailClickCount = (lead.emailClickCount || 0) + 1;
      if (detail) patch.lastClickedUrl = detail;
      break;

    case 'email.bounced':
      detail = payload.data?.bounce?.message || payload.data?.bounce?.type || 'Bounce';
      patch.emailStatus = 'bounced';
      patch.emailTrackingStatus = 'bounced';
      patch.emailBouncedAt = at;
      patch.emailBounceReason = detail;
      break;

    case 'email.complained':
      detail = 'Plainte spam — passé automatiquement en STOP';
      patch.stopReceived = true;
      patch.stopAt = at;
      patch.emailStatus = 'stop';
      patch.emailReply = 'stop';
      patch.callStatus = 'stop';
      patch.emailTrackingStatus = 'complained';
      break;

    case 'email.delivery_delayed':
      detail = 'Livraison retardée par le serveur destinataire';
      break;

    default:
      return null;
  }

  const nextEvent: EmailTrackingEvent = detail ? { type: eventType, at, detail } : { type: eventType, at };
  patch.emailEvents = [nextEvent, ...prevEvents].slice(0, 20);
  patch.updatedAt = new Date().toISOString();

  return patch;
}
