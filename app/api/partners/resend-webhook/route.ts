import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/partners/adminDb';
import {
  buildLeadPatchFromResendEvent,
  extractLeadIdFromTags,
  verifyResendWebhookSignature,
  type ResendWebhookPayload,
} from '@/lib/partners/resendWebhook';
import type { PartnerLead } from '@/lib/partners/types';

export const runtime = 'nodejs';

const LEADS_COL = 'partners_leads';

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: '/api/partners/resend-webhook',
    signatureVerification: Boolean(process.env.RESEND_WEBHOOK_SECRET?.trim()),
    supportedEvents: [
      'email.sent',
      'email.delivered',
      'email.opened',
      'email.clicked',
      'email.bounced',
      'email.complained',
      'email.delivery_delayed',
    ],
  });
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const webhookSecret = process.env.RESEND_WEBHOOK_SECRET?.trim();

    // En production, un webhook non signé est refusé : sinon n'importe qui pourrait injecter de faux événements.
    if (!webhookSecret && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'RESEND_WEBHOOK_SECRET manquant : webhook désactivé.' }, { status: 503 });
    }

    if (webhookSecret) {
      const valid = verifyResendWebhookSignature(
        rawBody,
        {
          svixId: req.headers.get('svix-id'),
          svixTimestamp: req.headers.get('svix-timestamp'),
          svixSignature: req.headers.get('svix-signature'),
        },
        webhookSecret
      );
      if (!valid) {
        return NextResponse.json({ error: 'Signature webhook Resend invalide.' }, { status: 401 });
      }
    }

    let payload: ResendWebhookPayload;
    try {
      payload = JSON.parse(rawBody) as ResendWebhookPayload;
    } catch {
      return NextResponse.json({ error: 'Payload JSON invalide.' }, { status: 400 });
    }

    const emailId = payload.data?.email_id;
    const tagLeadId = extractLeadIdFromTags(payload.data?.tags);

    let leadDocId: string | null = null;
    let leadData: Partial<PartnerLead> | null = null;

    // 1. Lookup direct via tag leadId (le plus rapide)
    if (tagLeadId) {
      const snap = await adminDb().collection(LEADS_COL).doc(tagLeadId).get();
      if (snap.exists) {
        leadDocId = snap.id;
        leadData = snap.data() as Partial<PartnerLead>;
      }
    }

    // 2. Fallback via lastResendMessageId
    if (!leadDocId && emailId) {
      const snap = await adminDb().collection(LEADS_COL).where('lastResendMessageId', '==', emailId).limit(1).get();
      if (!snap.empty) {
        leadDocId = snap.docs[0].id;
        leadData = snap.docs[0].data() as Partial<PartnerLead>;
      }
    }

    // 3. Fallback via destinataire (premier email `to`)
    if (!leadDocId && payload.data?.to?.[0]) {
      const normTo = payload.data.to[0].trim().toLowerCase();
      const snap = await adminDb().collection(LEADS_COL).where('normEmail', '==', normTo).limit(1).get();
      if (!snap.empty) {
        leadDocId = snap.docs[0].id;
        leadData = snap.docs[0].data() as Partial<PartnerLead>;
      }
    }

    if (!leadDocId || !leadData) {
      // On retourne 200 pour que Resend ne réessaie pas indéfiniment sur un email hors Partners
      return NextResponse.json({ ok: true, ignored: true, reason: 'lead_not_found' });
    }

    const patch = buildLeadPatchFromResendEvent(leadData, payload);
    if (!patch) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'unsupported_event' });
    }

    // Nettoyer d'éventuels `undefined` avant écriture Firestore
    const cleanPatch = JSON.parse(JSON.stringify(patch)) as Record<string, unknown>;
    await adminDb().collection(LEADS_COL).doc(leadDocId).update(cleanPatch);

    return NextResponse.json({
      ok: true,
      leadId: leadDocId,
      event: payload.type,
      trackingStatus: patch.emailTrackingStatus ?? null,
    });
  } catch (err) {
    console.error('[partners/resend-webhook]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur webhook Resend.' },
      { status: 500 }
    );
  }
}
