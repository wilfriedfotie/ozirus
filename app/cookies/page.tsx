'use client';

/**
 * Politique cookies : liste exacte de ce que le site garde sur l'appareil (à tenir à jour avec le code :
 * lib/consent.ts, lib/currency.tsx, components/GlobalLoader.tsx, app/mvp/sound.ts, app/partners) et accès
 * au panneau de choix. Même mise en page que /privacy.
 */
import Link from 'next/link';
import { openCookieSettings } from '@/lib/consent';

const H2: React.CSSProperties = { fontSize: 22, fontWeight: 700, margin: '0 0 16px' };
const P: React.CSSProperties = { lineHeight: 1.7, color: '#444', margin: '0 0 12px' };
const TH: React.CSSProperties = { textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#737373', padding: '0 12px 10px 0' };
const TD: React.CSSProperties = { padding: '14px 12px 14px 0', borderTop: '1px solid #eee', verticalAlign: 'top', fontSize: 14, lineHeight: 1.55, color: '#444' };

const NEEDED = [
  { name: 'ozirus_consent', kind: 'Cookie', why: 'Mémorise votre choix sur ce bandeau, pour ne pas vous le redemander à chaque page.', how: '6 mois' },
  { name: 'ozirus_currency', kind: 'Stockage local', why: 'Garde la devise et la région détectées (FCFA ou euro) pour afficher les bons prix et les bons exemples.', how: '7 jours' },
  { name: 'ozirus-loader-seen', kind: 'Stockage local', why: 'Évite de rejouer l’animation de chargement à chaque visite.', how: 'Jusqu’à effacement' },
  { name: 'ozirus_mvp_sound', kind: 'Stockage local', why: 'Retient si vous avez coupé le son sur la page « Projet IA ».', how: 'Jusqu’à effacement' },
  { name: 'ozirus_partner_setter', kind: 'Stockage local', why: 'Garde votre connexion à l’espace partenaires, si vous en avez un.', how: 'Jusqu’à déconnexion' },
];

export default function CookiesPage() {
  return (
    <main style={{ background: '#fff', color: '#111', fontFamily: 'var(--font-sans-loaded), sans-serif', padding: '80px 24px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <Link href="/" style={{ color: '#7967FF', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>← Retour à l’accueil</Link>

        <h1 style={{ fontFamily: 'var(--font-display-loaded), sans-serif', fontSize: 40, margin: '32px 0 16px' }}>Cookies et traceurs</h1>
        <p style={{ color: '#666', margin: '0 0 32px' }}>Dernière mise à jour : 10 décembre 2026</p>

        <p style={{ ...P, fontSize: 17, color: '#222' }}>
          Ozirus n’utilise aucun cookie publicitaire et ne revend aucune donnée. Voici tout ce que le site garde sur votre
          appareil, et pourquoi.
        </p>
        <button
          type="button"
          onClick={openCookieSettings}
          style={{ margin: '12px 0 48px', height: 44, padding: '0 22px', borderRadius: 99, border: 'none', background: '#7967FF', color: '#fff', font: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
        >
          Gérer mes choix
        </button>

        <section style={{ marginBottom: 48 }}>
          <h2 style={H2}>1. Nécessaires au fonctionnement</h2>
          <p style={P}>Ils ne servent qu’à faire marcher le site et ne demandent pas votre accord. Ils ne quittent pas votre appareil.</p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
              <thead>
                <tr><th style={TH}>Nom</th><th style={TH}>Type</th><th style={TH}>Utilité</th><th style={TH}>Durée</th></tr>
              </thead>
              <tbody>
                {NEEDED.map(r => (
                  <tr key={r.name}>
                    <td style={{ ...TD, color: '#111', fontWeight: 600, whiteSpace: 'nowrap' }}>{r.name}</td>
                    <td style={{ ...TD, whiteSpace: 'nowrap' }}>{r.kind}</td>
                    <td style={TD}>{r.why}</td>
                    <td style={{ ...TD, whiteSpace: 'nowrap', paddingRight: 0 }}>{r.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ marginBottom: 48 }}>
          <h2 style={H2}>2. Mesure d’audience (avec votre accord)</h2>
          <p style={P}>
            Si vous l’acceptez, nous comptons les pages vues et les clics sur nos boutons avec Vercel Web Analytics, pour
            savoir quelles pages vous sont utiles. Cet outil ne dépose pas de cookie : il calcule un identifiant anonyme qui
            change chaque jour, et ne nous transmet ni votre nom, ni votre adresse e-mail, ni votre adresse IP complète.
          </p>
          <p style={P}>
            Tant que vous n’avez pas accepté, rien n’est mesuré. Si vous retirez votre accord, la mesure s’arrête
            immédiatement.
          </p>
        </section>

        <section style={{ marginBottom: 48 }}>
          <h2 style={H2}>3. Vidéos</h2>
          <p style={P}>
            Nos vidéos sont hébergées sur YouTube en mode « confidentialité renforcée » (youtube-nocookie.com) et ne se
            chargent que lorsque vous cliquez sur lecture. YouTube peut alors appliquer ses propres règles, décrites dans
            la politique de confidentialité de Google.
          </p>
        </section>

        <section style={{ marginBottom: 48 }}>
          <h2 style={H2}>4. Vos droits</h2>
          <p style={P}>
            Vous pouvez changer d’avis à tout moment avec le bouton « Gérer mes choix » ci-dessus ou le lien « Cookies » en
            bas de nos pages, et effacer ces données depuis les réglages de votre navigateur. Pour toute question :{' '}
            <a href="mailto:wilfried@ozirus.agency" style={{ color: '#7967FF' }}>wilfried@ozirus.agency</a>. Voir aussi notre{' '}
            <Link href="/privacy" style={{ color: '#7967FF' }}>politique de confidentialité</Link>.
          </p>
        </section>

        <footer style={{ marginTop: 80, borderTop: '1px solid #eee', paddingTop: 40, textAlign: 'center' }}>
          <p style={{ color: '#999', fontSize: 14 }}>© {new Date().getFullYear()} Ozirus Agency · Douala, Cameroun</p>
        </footer>
      </div>
    </main>
  );
}
