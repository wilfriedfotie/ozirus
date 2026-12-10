/**
 * Accès aux données Partenaires depuis le navigateur : chaque appel passe par /api/partners/data,
 * qui vérifie la session et le rôle puis lit Firestore avec firebase-admin (lib/partners/serverService.ts).
 * Les règles Firestore des collections partners_* refusent tout accès direct.
 * Même interface qu'avant : les composants n'ont pas changé.
 */
import type { NewPartnerLeadInput, PartnerBatch, PartnerLead, PartnerSetter, PartnerSettings } from './types';

async function call<T>(op: string, ...args: unknown[]): Promise<T> {
  const res = await fetch('/api/partners/data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, args }),
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as { result?: T; error?: string };
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data.result as T;
}

export const partnersService = {
  listLeads: () => call<PartnerLead[]>('listLeads'),
  batchCreateLeads: (
    leads: NewPartnerLeadInput[],
    meta?: { batchId?: string; batchName?: string; assignedSetterId?: string }
  ) => call<PartnerLead[]>('batchCreateLeads', leads, meta),
  updateLead: (id: string, patch: Partial<PartnerLead>) => call<void>('updateLead', id, patch),
  deleteLead: (id: string) => call<void>('deleteLead', id),
  assignLeads: (leadIds: string[], setterId: string) => call<void>('assignLeads', leadIds, setterId),
  distributeLeadsRoundRobin: (leadIds: string[], setterIds: string[]) =>
    call<void>('distributeLeadsRoundRobin', leadIds, setterIds),

  listSetters: () => call<PartnerSetter[]>('listSetters'),
  createSetter: (input: Omit<PartnerSetter, 'id' | 'createdAt'>) => call<PartnerSetter>('createSetter', input),
  updateSetter: (id: string, patch: Partial<PartnerSetter>) => call<void>('updateSetter', id, patch),
  deleteSetter: (id: string) => call<void>('deleteSetter', id),

  listBatches: () => call<PartnerBatch[]>('listBatches'),
  createBatch: (input: Omit<PartnerBatch, 'id' | 'createdAt'>) => call<PartnerBatch>('createBatch', input),

  getSettings: () => call<PartnerSettings>('getSettings'),
  saveSettings: (settings: PartnerSettings) => call<void>('saveSettings', settings),
};
