/**
 * IA LEVERAGE (formation.ozirus.agency) — liste d'attente : constantes et validation partagées entre le
 * formulaire (navigateur) et l'API (`app/api/formation/waitlist`). Module pur : aucun accès réseau ni
 * secret, importable des deux côtés. La validation qui compte est celle du serveur.
 */

export const OFFER = {
  name: 'IA LEVERAGE',
  /** Prix normal (hors promo de lancement). */
  priceXaf: 50_000,
  priceLabel: '50 000 FCFA',
  days: 7,
  /** Format : vidéos enregistrées, à suivre à son rythme ; mises à jour pendant `updatesMonths` mois. Pas de limite de places. */
  updatesMonths: 12,
} as const;

/**
 * Ancienne promo de lancement (-50 %), terminée. Plus aucune date ni promo n'est affichée sur la page (demande
 * explicite du 30/12/2026) : ceci ne sert qu'à l'admin, pour lire le tarif dû aux inscrits d'avant la fin.
 */
export const LAUNCH = {
  promo: { pct: 50, priceXaf: 25_000, priceLabel: '25 000 FCFA', endsAt: '2026-12-25T23:59:59+01:00' },
} as const;

const PROMO_END_MS = Date.parse(LAUNCH.promo.endsAt);
/** Une inscription faite à cette date (ISO) bénéficie-t-elle du tarif promo ? */
export const promoEligible = (createdAtIso: string | null) => (createdAtIso ? Date.parse(createdAtIso) <= PROMO_END_MS : false);

/**
 * Vidéo de présentation (VSL) du hero. `src` vide = cadre « bientôt en ligne » à la place du lecteur.
 * Accepte un fichier (`/videos/formation-vsl.mp4`, dans public/) ou un lien YouTube / Vimeo.
 */
export const VSL: { src: string; poster?: string; duration?: string } = {
  src: '/videos/formation-vsl.mp4',
  poster: '/videos/formation-vsl-poster.jpg',
  duration: '2 min 47',
};

/** Version du texte de consentement enregistrée avec chaque inscription (à incrémenter si le texte change). */
export const CONSENT_VERSION = 'formation-waitlist-v1';
export const CONSENT_TEXT =
  "J'accepte qu'Ozirus me contacte par e-mail ou WhatsApp au sujet d'IA LEVERAGE (modalités, activation de ton accès). Mes coordonnées restent privées et je peux demander leur suppression à tout moment.";

/** Pays proposés, avec indicatif téléphonique par défaut (modifiable : diaspora, numéro étranger). */
export const COUNTRIES: readonly { code: string; label: string; dial: string }[] = [
  { code: 'CM', label: 'Cameroun', dial: '+237' },
  { code: 'CI', label: "Côte d'Ivoire", dial: '+225' },
  { code: 'SN', label: 'Sénégal', dial: '+221' },
  { code: 'GA', label: 'Gabon', dial: '+241' },
  { code: 'CG', label: 'Congo-Brazzaville', dial: '+242' },
  { code: 'CD', label: 'RD Congo', dial: '+243' },
  { code: 'BJ', label: 'Bénin', dial: '+229' },
  { code: 'TG', label: 'Togo', dial: '+228' },
  { code: 'BF', label: 'Burkina Faso', dial: '+226' },
  { code: 'ML', label: 'Mali', dial: '+223' },
  { code: 'NE', label: 'Niger', dial: '+227' },
  { code: 'GN', label: 'Guinée', dial: '+224' },
  { code: 'TD', label: 'Tchad', dial: '+235' },
  { code: 'CF', label: 'Centrafrique', dial: '+236' },
  { code: 'GQ', label: 'Guinée équatoriale', dial: '+240' },
  { code: 'MG', label: 'Madagascar', dial: '+261' },
  { code: 'RW', label: 'Rwanda', dial: '+250' },
  { code: 'BI', label: 'Burundi', dial: '+257' },
  { code: 'DJ', label: 'Djibouti', dial: '+253' },
  { code: 'KM', label: 'Comores', dial: '+269' },
  { code: 'MR', label: 'Mauritanie', dial: '+222' },
  { code: 'MA', label: 'Maroc', dial: '+212' },
  { code: 'DZ', label: 'Algérie', dial: '+213' },
  { code: 'TN', label: 'Tunisie', dial: '+216' },
  { code: 'FR', label: 'France', dial: '+33' },
  { code: 'BE', label: 'Belgique', dial: '+32' },
  { code: 'CH', label: 'Suisse', dial: '+41' },
  { code: 'CA', label: 'Canada', dial: '+1' },
  { code: 'OTHER', label: 'Autre pays', dial: '' },
];

export const DIAL_CODES = Array.from(new Set(COUNTRIES.map(c => c.dial).filter(Boolean)));

export const GOALS: readonly { value: string; label: string }[] = [
  { value: 'competences', label: 'Monter en compétence avec l’IA' },
  { value: 'travail', label: 'Mieux travailler dans mon poste actuel' },
  { value: 'service', label: 'Créer un service que je peux vendre' },
  { value: 'business', label: 'Utiliser l’IA dans mon activité' },
  { value: 'autre', label: 'Autre / je ne sais pas encore' },
];

export const DEVICES: readonly { value: string; label: string }[] = [
  { value: 'phone', label: 'Téléphone seulement' },
  { value: 'both', label: 'Téléphone et ordinateur' },
];

export const LIMITS = {
  body: 4_096, // octets, corps JSON complet
  firstName: 60,
  email: 160,
  phoneDigits: { min: 6, max: 14 }, // chiffres du numéro local (hors indicatif)
  e164Digits: { min: 8, max: 15 },
  source: 200,
} as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
// Lettres (accents compris), espaces, apostrophes, tirets, points.
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’. -]*$/u;

export type WaitlistInput = {
  firstName: string;
  email: string;
  country: string;
  dial: string;
  phone: string;
  goal?: string;
  device?: string;
  consent: boolean;
  website?: string; // champ piège
  source?: string;
};

export type WaitlistEntry = {
  firstName: string;
  email: string;
  country: string; // code ISO ou OTHER
  whatsapp: string; // E.164 : +2376…
  goal: string | null;
  device: string | null;
  source: string | null;
};

export type FieldErrors = Partial<Record<'firstName' | 'email' | 'country' | 'phone' | 'consent' | 'goal' | 'device', string>>;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.normalize('NFC').trim().replace(/\s+/g, ' ').slice(0, max + 1) : '');

/** Valide et normalise une inscription. Ne fait confiance à rien de ce qui vient du navigateur. */
export function validateWaitlist(raw: unknown): { ok: true; entry: WaitlistEntry } | { ok: false; errors: FieldErrors } {
  const b = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const firstName = str(b.firstName, LIMITS.firstName);
  if (!firstName) errors.firstName = 'Indique ton prénom.';
  else if (firstName.length > LIMITS.firstName || !NAME_RE.test(firstName)) errors.firstName = 'Prénom invalide (lettres uniquement, 60 caractères max).';

  const email = str(b.email, LIMITS.email).toLowerCase();
  if (!email) errors.email = 'Indique ton adresse e-mail.';
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = 'Adresse e-mail invalide.';

  const country = str(b.country, 8).toUpperCase();
  if (!COUNTRIES.some(c => c.code === country)) errors.country = 'Choisis ton pays.';

  const dialRaw = str(b.dial, 6).replace(/[^\d+]/g, '');
  const dial = dialRaw.startsWith('+') ? dialRaw : dialRaw ? `+${dialRaw}` : '';
  let phone = str(b.phone, 30).replace(/[\s().-]/g, '');
  let whatsapp = '';
  if (!phone) errors.phone = 'Indique ton numéro WhatsApp.';
  else {
    if (phone.startsWith('00')) phone = `+${phone.slice(2)}`;
    if (phone.startsWith('+')) {
      // Numéro saisi au format international complet : on l'accepte tel quel.
      const digits = phone.slice(1);
      if (/^\d+$/.test(digits) && digits.length >= LIMITS.e164Digits.min && digits.length <= LIMITS.e164Digits.max) whatsapp = `+${digits}`;
    } else if (/^\d+$/.test(phone) && /^\+\d{1,4}$/.test(dial)) {
      const local = dial === '+33' || dial === '+32' || dial === '+41' ? phone.replace(/^0/, '') : phone;
      const full = dial.slice(1) + local;
      if (local.length >= LIMITS.phoneDigits.min && local.length <= LIMITS.phoneDigits.max && full.length <= LIMITS.e164Digits.max) whatsapp = `+${full}`;
    }
    if (!whatsapp) errors.phone = /^\+\d{1,4}$/.test(dial) || phone.startsWith('+') ? 'Numéro WhatsApp invalide.' : 'Choisis l’indicatif de ton pays.';
  }

  const goalRaw = str(b.goal, 20);
  const goal = goalRaw ? (GOALS.some(g => g.value === goalRaw) ? goalRaw : null) : null;
  if (goalRaw && !goal) errors.goal = 'Objectif inconnu.';

  const deviceRaw = str(b.device, 10);
  const device = deviceRaw ? (DEVICES.some(d => d.value === deviceRaw) ? deviceRaw : null) : null;
  if (deviceRaw && !device) errors.device = 'Choix inconnu.';

  if (b.consent !== true) errors.consent = 'Ton accord est nécessaire pour qu’on puisse te recontacter.';

  const source = str(b.source, LIMITS.source).slice(0, LIMITS.source) || null;

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, entry: { firstName, email, country, whatsapp, goal, device, source } };
}

export const countryLabel = (code: string) => COUNTRIES.find(c => c.code === code)?.label ?? code;
export const goalLabel = (v: string | null) => (v ? GOALS.find(g => g.value === v)?.label ?? v : '—');
export const deviceLabel = (v: string | null) => (v ? DEVICES.find(d => d.value === v)?.label ?? v : '—');
