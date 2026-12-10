import { NextRequest, NextResponse } from 'next/server';
import { AdminDbNotConfigured } from '@/lib/partners/adminDb';
import { serverPartners } from '@/lib/partners/serverService';
import { PARTNERS_COOKIE, verifySession, type PartnersSession } from '@/lib/partners/session';
import type { PartnerLead } from '@/lib/partners/types';

export const runtime = 'nodejs';

// Seul point d'accès aux données Partenaires (les règles Firestore partners_* refusent le navigateur).
// POST { op, args } ; le rôle vient du cookie signé, jamais du corps de la requête.

type Op = keyof typeof serverPartners;
const SETTER_OPS: Op[] = ['listLeads', 'listSetters', 'listBatches', 'getSettings', 'updateLead'];
// Champs qu'un setter ne peut pas changer sur un prospect
const ADMIN_ONLY_LEAD_FIELDS: (keyof PartnerLead)[] = ['assignedSetterId', 'assignedAt', 'batchId', 'batchName', 'createdAt'];

const err = (status: number, error: string) => NextResponse.json({ error }, { status });

async function runAsSetter(session: PartnersSession, op: Op, args: unknown[]) {
  const me = session.setterId!;
  switch (op) {
    case 'listLeads':
      return (await serverPartners.listLeads()).filter(l => l.assignedSetterId === me);
    case 'listSetters':
      // le setter ne reçoit que des noms, aucun code PIN
      return (await serverPartners.listSetters()).map(({ pin: _pin, ...s }) => {
        void _pin;
        return { ...s, pin: '' };
      });
    case 'updateLead': {
      const [id, patch] = args as [string, Partial<PartnerLead>];
      const lead = await serverPartners.getLead(String(id));
      if (!lead || lead.assignedSetterId !== me) return null;
      const clean = { ...(patch || {}) } as Record<string, unknown>;
      for (const f of ADMIN_ONLY_LEAD_FIELDS) delete clean[f];
      await serverPartners.updateLead(lead.id, clean as Partial<PartnerLead>);
      return true;
    }
    case 'listBatches':
      return serverPartners.listBatches();
    case 'getSettings':
      return serverPartners.getSettings();
    default:
      return undefined;
  }
}

export async function POST(req: NextRequest) {
  const session = await verifySession(req.cookies.get(PARTNERS_COOKIE)?.value);
  if (!session) return err(401, 'Connexion requise.');

  const body = (await req.json().catch(() => ({}))) as { op?: string; args?: unknown[] };
  const op = body.op as Op;
  const args = Array.isArray(body.args) ? body.args : [];
  if (!op || !Object.prototype.hasOwnProperty.call(serverPartners, op) || op === 'getLead') return err(400, 'Opération inconnue.');

  try {
    if (session.role === 'setter') {
      if (!SETTER_OPS.includes(op)) return err(403, 'Réservé à l’admin.');
      const result = await runAsSetter(session, op, args);
      if (result === null) return err(403, 'Ce prospect ne vous est pas attribué.');
      return NextResponse.json({ result: result === true ? null : result });
    }
    const fn = serverPartners[op] as (...a: unknown[]) => Promise<unknown>;
    const result = await fn(...args);
    return NextResponse.json({ result: result ?? null });
  } catch (e) {
    if (e instanceof AdminDbNotConfigured) return err(503, e.message);
    console.error('[partners/data]', op, e);
    return err(500, e instanceof Error ? e.message : 'Erreur serveur.');
  }
}
