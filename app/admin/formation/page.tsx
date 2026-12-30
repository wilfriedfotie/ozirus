import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminDbNotConfigured } from '@/lib/partners/adminDb';
import { formationAdmin } from '@/lib/formation/adminAuth';
import { listWaitlist, type WaitlistRow } from '@/lib/formation/store';
import FormationAdminClient from './FormationAdminClient';

// Liste d'attente IA LEVERAGE (privée). Composant serveur : l'accès est vérifié ici (connexion Google admin
// via NextAuth, ou session admin Partenaires) AVANT toute lecture Firestore. Les fiches ne sont jamais
// envoyées au navigateur d'un visiteur non autorisé. Le middleware /admin (NextAuth) protège déjà la route.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'IA LEVERAGE — inscrits | Admin Ozirus', robots: { index: false, follow: false } };

const shell: React.CSSProperties = { minHeight: '100vh', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: 'var(--font-sans-loaded), sans-serif' };
const card: React.CSSProperties = { maxWidth: 440, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, padding: 28, color: '#0F172A' };

export default async function FormationAdminPage() {
  const access = await formationAdmin();
  if (!access.ok) {
    return (
      <main style={shell}>
        <div style={card}>
          <h1 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Accès réservé</h1>
          <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, marginBottom: 18 }}>
            Connecte-toi avec un compte Google admin d’Ozirus pour voir la liste d’attente IA LEVERAGE.
          </p>
          <Link href="/login" style={{ display: 'inline-block', background: '#7967FF', color: '#fff', padding: '11px 18px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
            Se connecter
          </Link>
        </div>
      </main>
    );
  }

  let rows: WaitlistRow[] = [];
  let error = '';
  try {
    rows = await listWaitlist();
  } catch (e) {
    error = e instanceof AdminDbNotConfigured ? 'FIREBASE_SERVICE_ACCOUNT manquant : lecture impossible.' : 'Lecture Firestore impossible.';
    console.error('[admin-formation] lecture', (e as Error).message);
  }
  return <FormationAdminClient initialRows={rows} loadError={error} />;
}
