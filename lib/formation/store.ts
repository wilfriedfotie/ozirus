/**
 * IA LEVERAGE — stockage privé de la liste d'attente (Firestore `formation_waitlist`, via firebase-admin).
 * Les règles Firestore de cette collection refusent tout accès navigateur (`if false`) : seul le serveur
 * lit et écrit. Aucune route publique ne lit ni ne compte ces fiches.
 * Ne jamais importer côté client.
 */
import 'server-only';
import { createHash } from 'node:crypto';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/partners/adminDb';
import { CONSENT_TEXT, CONSENT_VERSION, type WaitlistEntry } from './waitlist';

export const WAITLIST_COLLECTION = 'formation_waitlist';

export const STATUSES = [
  { value: 'new', label: 'À contacter' },
  { value: 'contacted', label: 'Contacté' },
  { value: 'confirmed', label: 'Accès confirmé (payé)' },
  { value: 'declined', label: 'Pas intéressé' },
] as const;
export type WaitlistStatus = (typeof STATUSES)[number]['value'];
export const isStatus = (v: unknown): v is WaitlistStatus => STATUSES.some(s => s.value === v);

/** Identifiant = hash de l'e-mail : une même adresse ne crée jamais deux fiches. */
export const waitlistId = (email: string) => createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 32);

/**
 * Enregistre l'inscription. `create` est atomique : s'il échoue parce que la fiche existe, on met à jour
 * les coordonnées (sans toucher au statut ni à la date de première inscription).
 * Lève une erreur si rien n'a été écrit : l'appelant ne doit alors jamais annoncer de succès.
 */
export async function saveWaitlistEntry(entry: WaitlistEntry): Promise<{ created: boolean; id: string }> {
  const id = waitlistId(entry.email);
  const ref = adminDb().collection(WAITLIST_COLLECTION).doc(id);
  const data = {
    firstName: entry.firstName,
    email: entry.email,
    country: entry.country,
    whatsapp: entry.whatsapp,
    consent: { version: CONSENT_VERSION, text: CONSENT_TEXT, at: FieldValue.serverTimestamp() },
    updatedAt: FieldValue.serverTimestamp(),
  };
  try {
    await ref.create({ ...data, goal: entry.goal, device: entry.device, source: entry.source, status: 'new', submissions: 1, createdAt: FieldValue.serverTimestamp() });
    return { created: true, id };
  } catch (error) {
    // gRPC 6 = ALREADY_EXISTS : déjà inscrit, on met à jour.
    if ((error as { code?: number }).code !== 6) throw error;
    // Les champs facultatifs laissés vides n'effacent pas ce qui avait été donné la première fois.
    await ref.update({ ...data, ...(entry.goal && { goal: entry.goal }), ...(entry.device && { device: entry.device }), submissions: FieldValue.increment(1) });
    return { created: false, id };
  }
}

export type WaitlistRow = {
  id: string;
  firstName: string;
  email: string;
  country: string;
  whatsapp: string;
  goal: string | null;
  device: string | null;
  source: string | null;
  status: WaitlistStatus;
  submissions: number;
  note: string;
  createdAt: string | null;
  updatedAt: string | null;
};

const iso = (v: unknown) => (v instanceof Timestamp ? v.toDate().toISOString() : null);

export async function listWaitlist(): Promise<WaitlistRow[]> {
  const snap = await adminDb().collection(WAITLIST_COLLECTION).orderBy('createdAt', 'desc').limit(2000).get();
  return snap.docs.map(d => {
    const x = d.data();
    return {
      id: d.id,
      firstName: String(x.firstName ?? ''),
      email: String(x.email ?? ''),
      country: String(x.country ?? ''),
      whatsapp: String(x.whatsapp ?? ''),
      goal: (x.goal as string) ?? null,
      device: (x.device as string) ?? null,
      source: (x.source as string) ?? null,
      status: isStatus(x.status) ? x.status : 'new',
      submissions: Number(x.submissions ?? 1),
      note: String(x.note ?? ''),
      createdAt: iso(x.createdAt),
      updatedAt: iso(x.updatedAt),
    };
  });
}

export async function updateWaitlistStatus(id: string, status: WaitlistStatus, note?: string) {
  if (!/^[a-f0-9]{32}$/.test(id)) throw new Error('Identifiant invalide.');
  await adminDb()
    .collection(WAITLIST_COLLECTION)
    .doc(id)
    .update({ status, ...(note !== undefined && { note: note.slice(0, 500) }), statusAt: FieldValue.serverTimestamp() });
}

export async function deleteWaitlistEntry(id: string) {
  if (!/^[a-f0-9]{32}$/.test(id)) throw new Error('Identifiant invalide.');
  await adminDb().collection(WAITLIST_COLLECTION).doc(id).delete();
}
