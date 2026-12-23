/**
 * Données de l'espace Partenaires, côté serveur uniquement (firebase-admin).
 * Appelé par /api/partners/data (avec contrôle du rôle), /api/partners/auth et le webhook Resend.
 */
import 'server-only';
import { adminDb } from './adminDb';
import { DEFAULT_PARTNER_SETTINGS, normalizeReplyTo } from './emailTemplate';
import type { NewPartnerLeadInput, PartnerBatch, PartnerLead, PartnerSetter, PartnerSettings } from './types';

export const LEADS_COL = 'partners_leads';
const SETTERS_COL = 'partners_setters';
const BATCHES_COL = 'partners_batches';
const SETTINGS_COL = 'partners_settings';
const SETTINGS_DOC = 'default';
const CHUNK = 400; // un batch Firestore est limité à 500 opérations

// Firestore rejette toute valeur `undefined`.
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripUndefined) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) if (v !== undefined) out[k] = stripUndefined(v);
    return out as T;
  }
  return value;
}

const col = (name: string) => adminDb().collection(name);

export const serverPartners = {
  // ─── LEADS ──────────────────────────────────────────────────
  async listLeads(): Promise<PartnerLead[]> {
    const snap = await col(LEADS_COL).orderBy('createdAt', 'desc').get();
    return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<PartnerLead, 'id'>) }));
  },

  async getLead(id: string): Promise<PartnerLead | null> {
    const snap = await col(LEADS_COL).doc(id).get();
    return snap.exists ? { id: snap.id, ...(snap.data() as Omit<PartnerLead, 'id'>) } : null;
  },

  async batchCreateLeads(
    leads: NewPartnerLeadInput[],
    meta?: { batchId?: string; batchName?: string; assignedSetterId?: string }
  ): Promise<PartnerLead[]> {
    const now = new Date().toISOString();
    const created: PartnerLead[] = [];
    for (let i = 0; i < leads.length; i += CHUNK) {
      const batch = adminDb().batch();
      for (const item of leads.slice(i, i + CHUNK)) {
        const ref = col(LEADS_COL).doc();
        const assignedSetterId = item.assignedSetterId ?? meta?.assignedSetterId ?? '';
        const payload = stripUndefined({
          ...item,
          batchId: meta?.batchId ?? item.batchId ?? '',
          batchName: meta?.batchName ?? item.batchName ?? '',
          assignedSetterId,
          assignedAt: assignedSetterId ? now : undefined,
          createdAt: now,
          updatedAt: now,
        });
        batch.set(ref, payload);
        created.push({ id: ref.id, ...(payload as Omit<PartnerLead, 'id'>) });
      }
      await batch.commit();
    }
    return created;
  },

  async updateLead(id: string, patch: Partial<PartnerLead>): Promise<void> {
    const { id: _ignored, ...rest } = patch;
    void _ignored;
    await col(LEADS_COL).doc(id).update(stripUndefined({ ...rest, updatedAt: new Date().toISOString() }) as Record<string, unknown>);
  },

  async deleteLead(id: string): Promise<void> {
    await col(LEADS_COL).doc(id).delete();
  },

  async assignLeads(leadIds: string[], setterId: string): Promise<void> {
    const now = new Date().toISOString();
    for (let i = 0; i < leadIds.length; i += CHUNK) {
      const batch = adminDb().batch();
      for (const id of leadIds.slice(i, i + CHUNK)) {
        batch.update(col(LEADS_COL).doc(id), { assignedSetterId: setterId, assignedAt: setterId ? now : '', updatedAt: now });
      }
      await batch.commit();
    }
  },

  async distributeLeadsRoundRobin(leadIds: string[], setterIds: string[]): Promise<void> {
    if (setterIds.length === 0 || leadIds.length === 0) return;
    const now = new Date().toISOString();
    for (let i = 0; i < leadIds.length; i += CHUNK) {
      const batch = adminDb().batch();
      leadIds.slice(i, i + CHUNK).forEach((id, idx) => {
        batch.update(col(LEADS_COL).doc(id), {
          assignedSetterId: setterIds[(i + idx) % setterIds.length],
          assignedAt: now,
          updatedAt: now,
        });
      });
      await batch.commit();
    }
  },

  // ─── SETTERS ────────────────────────────────────────────────
  async listSetters(): Promise<PartnerSetter[]> {
    const snap = await col(SETTERS_COL).orderBy('createdAt', 'desc').get();
    return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<PartnerSetter, 'id'>) }));
  },

  async createSetter(input: Omit<PartnerSetter, 'id' | 'createdAt'>): Promise<PartnerSetter> {
    const payload = stripUndefined({ ...input, createdAt: new Date().toISOString() });
    const ref = await col(SETTERS_COL).add(payload);
    return { id: ref.id, ...(payload as Omit<PartnerSetter, 'id'>) };
  },

  async updateSetter(id: string, patch: Partial<PartnerSetter>): Promise<void> {
    const { id: _ignored, ...rest } = patch;
    void _ignored;
    await col(SETTERS_COL).doc(id).update(stripUndefined(rest) as Record<string, unknown>);
  },

  async deleteSetter(id: string): Promise<void> {
    await col(SETTERS_COL).doc(id).delete();
  },

  // ─── LOTS D'IMPORT ──────────────────────────────────────────
  async listBatches(): Promise<PartnerBatch[]> {
    const snap = await col(BATCHES_COL).orderBy('createdAt', 'desc').get();
    return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<PartnerBatch, 'id'>) }));
  },

  async createBatch(input: Omit<PartnerBatch, 'id' | 'createdAt'>): Promise<PartnerBatch> {
    const payload = stripUndefined({ ...input, createdAt: new Date().toISOString() });
    const ref = await col(BATCHES_COL).add(payload);
    return { id: ref.id, ...(payload as Omit<PartnerBatch, 'id'>) };
  },

  // ─── RÉGLAGES ───────────────────────────────────────────────
  async getSettings(): Promise<PartnerSettings> {
    const snap = await col(SETTINGS_COL).doc(SETTINGS_DOC).get();
    if (!snap.exists) return DEFAULT_PARTNER_SETTINGS;
    const merged = { ...DEFAULT_PARTNER_SETTINGS, ...(snap.data() as Partial<PartnerSettings>) };
    return { ...merged, defaultReplyTo: normalizeReplyTo(merged.defaultReplyTo) };
  },

  async saveSettings(settings: PartnerSettings): Promise<void> {
    await col(SETTINGS_COL).doc(SETTINGS_DOC).set(stripUndefined(settings), { merge: true });
  },
};
