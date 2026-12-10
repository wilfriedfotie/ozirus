/**
 * Firestore côté serveur (firebase-admin) pour l'espace Partenaires : les règles Firestore des collections
 * partners_* refusent tout accès depuis le navigateur, seul le serveur lit et écrit.
 * Identifiants : FIREBASE_SERVICE_ACCOUNT = le JSON du compte de service (brut ou en base64),
 * généré dans la console Firebase → Paramètres du projet → Comptes de service → Générer une clé privée.
 * Ne jamais importer côté client.
 */
import 'server-only';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

const APP_NAME = 'ozirus-partners';

export class AdminDbNotConfigured extends Error {
  constructor() {
    super('FIREBASE_SERVICE_ACCOUNT manquant : accès aux données Partenaires impossible.');
  }
}

function credentials() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!raw) throw new AdminDbNotConfigured();
  const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
  const sa = JSON.parse(json) as { project_id: string; client_email: string; private_key: string };
  return { projectId: sa.project_id, clientEmail: sa.client_email, privateKey: sa.private_key.replace(/\\n/g, '\n') };
}

let cached: Firestore | null = null;

export function adminDb(): Firestore {
  if (cached) return cached;
  const existing = getApps().find(a => a.name === APP_NAME);
  const app: App = existing ?? initializeApp({ credential: cert(credentials()) }, APP_NAME);
  cached = getFirestore(app);
  return cached;
}
