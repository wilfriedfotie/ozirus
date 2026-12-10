import type {
  DedupeMatchField,
  DedupeReason,
  DuplicateItem,
  ImportAnalysis,
  NewPartnerLeadInput,
  PartnerLead,
} from './types';

// Domaines partagés / annuaires / messageries gratuites : on ne dédoublonne PAS
// deux entreprises différentes sur le seul fait qu'elles partagent ces domaines.
const SHARED_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.fr',
  'yahoo.com',
  'hotmail.fr',
  'hotmail.com',
  'outlook.fr',
  'outlook.com',
  'live.fr',
  'live.com',
  'wanadoo.fr',
  'orange.fr',
  'free.fr',
  'sfr.fr',
  'laposte.net',
  'aol.com',
  'icloud.com',
  'me.com',
  'site-solocal.com',
  'pagesjaunes.fr',
  'annuaire-france.net',
  'concessionnaire.renault.fr',
  'agents.peugeot.fr',
  'renault.fr',
  'peugeot.fr',
  'citroen.fr',
  'century21.fr',
  'nestenn.com',
  'proprietes-privees.com',
  'l-expert-comptable.com',
  'facebook.com',
  'instagram.com',
  'linkedin.com',
]);

function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizeEmail(raw: string): string {
  const s = (raw || '').trim().toLowerCase();
  if (!s || !s.includes('@')) return '';
  return s.replace(/\s+/g, '');
}

export function normalizeDomain(raw: string): string {
  let s = (raw || '').trim().toLowerCase();
  if (!s) return '';
  // Retirer parenthèses explicatives ex: "concessionnaire.renault.fr (Blagnac)"
  s = s.replace(/\([^)]*\)/g, '').trim();
  // Retirer protocole
  s = s.replace(/^https?:\/\//, '');
  // Retirer www.
  s = s.replace(/^www\./, '');
  // Garder uniquement le host
  s = s.split('/')[0].split('?')[0].split('#')[0].trim();
  if (!s || !s.includes('.')) return '';
  // Ignorer les sous-domaines de plateformes partagées (ex: foo.site-solocal.com)
  for (const shared of SHARED_DOMAINS) {
    if (s === shared || s.endsWith(`.${shared}`)) {
      return '';
    }
  }
  return s;
}

export function normalizePhone(raw: string): string {
  let digits = (raw || '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  // Normaliser indicatif France +33 / 0033 → 0
  if (digits.startsWith('+33')) {
    digits = '0' + digits.slice(3);
  } else if (digits.startsWith('0033')) {
    digits = '0' + digits.slice(4);
  } else {
    digits = digits.replace(/^\+/, '');
  }
  // Un téléphone valide a au moins 8 chiffres
  return digits.length >= 8 ? digits : '';
}

export function normalizeCompanyCity(company: string, city: string): string {
  const clean = (v: string) =>
    stripAccents((v || '').toLowerCase())
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\b(sas|sarl|eurl|sa|sasu|sci|snc|eirl|auto)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const c = clean(company);
  const v = clean(city);
  if (!c) return '';
  return v ? `${c}|${v}` : c;
}

export function buildDedupeKeys(input: {
  email: string;
  website: string;
  phone: string;
  company: string;
  city: string;
}) {
  return {
    normEmail: normalizeEmail(input.email),
    normDomain: normalizeDomain(input.website),
    normPhone: normalizePhone(input.phone),
    normCompanyCity: normalizeCompanyCity(input.company, input.city),
  };
}

export function isLeadContacted(lead: PartnerLead): boolean {
  if (lead.stopReceived) return true;
  if (lead.emailStatus !== 'to_send') return true;
  if (lead.emailSentAt) return true;
  if (lead.callAttempts > 0) return true;
  if (
    lead.callStatus !== 'to_call' &&
    lead.callStatus !== 'phone_missing'
  ) {
    return true;
  }
  return false;
}

function classifyExistingMatch(existing: PartnerLead): DedupeReason {
  if (existing.stopReceived || existing.emailStatus === 'stop' || existing.callStatus === 'stop') {
    return 'stop';
  }
  if (isLeadContacted(existing)) {
    return 'already_contacted';
  }
  return 'already_in_db';
}

/**
 * Compare un lot importé à la base existante (et dédoublonne en interne le fichier).
 * Priorité des clés : email → téléphone → domaine dédié → entreprise+ville.
 */
export function analyzeImport(
  incomingRows: NewPartnerLeadInput[],
  existingLeads: PartnerLead[],
  ignoredRowCount = 0
): ImportAnalysis {
  const byEmail = new Map<string, PartnerLead>();
  const byPhone = new Map<string, PartnerLead>();
  const byDomain = new Map<string, PartnerLead>();
  const byCompanyCity = new Map<string, PartnerLead>();

  for (const lead of existingLeads) {
    const email = lead.normEmail || normalizeEmail(lead.email);
    const phone = lead.normPhone || normalizePhone(lead.phone);
    const domain = lead.normDomain || normalizeDomain(lead.website);
    const cc = lead.normCompanyCity || normalizeCompanyCity(lead.company, lead.city);

    // En cas de doublon historique, privilégier STOP puis contacté
    const put = (map: Map<string, PartnerLead>, key: string) => {
      if (!key) return;
      const prev = map.get(key);
      if (!prev || lead.stopReceived || (!prev.stopReceived && isLeadContacted(lead))) {
        map.set(key, lead);
      }
    };
    put(byEmail, email);
    put(byPhone, phone);
    put(byDomain, domain);
    put(byCompanyCity, cc);
  }

  const seenEmails = new Set<string>();
  const seenPhones = new Set<string>();
  const seenDomains = new Set<string>();
  const seenCompanyCities = new Set<string>();

  const newLeads: NewPartnerLeadInput[] = [];
  const duplicates: DuplicateItem[] = [];

  let stopCount = 0;
  let alreadyContactedCount = 0;
  let alreadyInDbCount = 0;
  let duplicateInFileCount = 0;

  for (const row of incomingRows) {
    const email = row.normEmail || normalizeEmail(row.email);
    const phone = row.normPhone || normalizePhone(row.phone);
    const domain = row.normDomain || normalizeDomain(row.website);
    const cc = row.normCompanyCity || normalizeCompanyCity(row.company, row.city);

    // 1. Vérifier contre la base existante
    let matchedLead: PartnerLead | undefined;
    let matchField: DedupeMatchField | undefined;

    if (email && byEmail.has(email)) {
      matchedLead = byEmail.get(email);
      matchField = 'email';
    } else if (phone && byPhone.has(phone)) {
      matchedLead = byPhone.get(phone);
      matchField = 'phone';
    } else if (domain && byDomain.has(domain)) {
      matchedLead = byDomain.get(domain);
      matchField = 'domain';
    } else if (cc && byCompanyCity.has(cc)) {
      matchedLead = byCompanyCity.get(cc);
      matchField = 'company_city';
    }

    if (matchedLead && matchField) {
      const reason = classifyExistingMatch(matchedLead);
      if (reason === 'stop') stopCount++;
      else if (reason === 'already_contacted') alreadyContactedCount++;
      else alreadyInDbCount++;

      duplicates.push({
        incoming: row,
        reason,
        matchField,
        existingLead: matchedLead,
      });
      continue;
    }

    // 2. Vérifier contre les lignes déjà acceptées dans le même fichier
    let inFileField: DedupeMatchField | undefined;
    if (email && seenEmails.has(email)) inFileField = 'email';
    else if (phone && seenPhones.has(phone)) inFileField = 'phone';
    else if (domain && seenDomains.has(domain)) inFileField = 'domain';
    else if (cc && seenCompanyCities.has(cc)) inFileField = 'company_city';

    if (inFileField) {
      duplicateInFileCount++;
      duplicates.push({
        incoming: row,
        reason: 'duplicate_in_file',
        matchField: inFileField,
      });
      continue;
    }

    if (email) seenEmails.add(email);
    if (phone) seenPhones.add(phone);
    if (domain) seenDomains.add(domain);
    if (cc) seenCompanyCities.add(cc);

    newLeads.push({
      ...row,
      normEmail: email,
      normPhone: phone,
      normDomain: domain,
      normCompanyCity: cc,
    });
  }

  return {
    newLeads,
    duplicates,
    ignoredRowCount,
    stats: {
      totalValidRows: incomingRows.length,
      newCount: newLeads.length,
      stopCount,
      alreadyContactedCount,
      alreadyInDbCount,
      duplicateInFileCount,
    },
  };
}

/**
 * Calcule la date d'appel planifiée (YYYY-MM-DD) à J + delayDays après l'envoi de l'email.
 */
export function computeScheduledCallDate(sentIso: string, delayDays: number): string {
  const base = new Date(sentIso);
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + delayDays);
    return fallback.toISOString().slice(0, 10);
  }
  base.setDate(base.getDate() + Math.max(0, delayDays));
  return base.toISOString().slice(0, 10);
}

/**
 * Indique si un lead est prêt à être appelé aujourd'hui (J+N atteint, rappel du jour, ou réponse positive).
 */
export function isReadyToCall(lead: PartnerLead, todayIso = new Date().toISOString().slice(0, 10)): boolean {
  if (lead.stopReceived || lead.emailStatus === 'stop' || lead.callStatus === 'stop') return false;
  if (lead.callStatus === 'meeting_booked' || lead.callStatus === 'not_interested') return false;
  if (lead.emailReply === 'not_interested' || lead.emailReply === 'stop') return false;

  // Si le prospect a répondu positivement ou posé une question → à appeler tout de suite
  if (lead.emailReply === 'positive' || lead.emailReply === 'question') return true;

  // Si l'email a été envoyé et la date d'appel planifiée est atteinte ou dépassée
  if (lead.emailStatus === 'sent' || lead.emailStatus === 'replied') {
    if (lead.callScheduledAt && lead.callScheduledAt <= todayIso) {
      return true;
    }
  }

  // Si un rappel a été explicitement planifié pour aujourd'hui ou avant
  if (lead.callStatus === 'callback' && lead.callScheduledAt && lead.callScheduledAt <= todayIso) {
    return true;
  }

  return false;
}

export function daysUntilCall(lead: PartnerLead, todayIso = new Date().toISOString().slice(0, 10)): number | null {
  if (!lead.callScheduledAt) return null;
  const target = new Date(`${lead.callScheduledAt}T00:00:00Z`).getTime();
  const today = new Date(`${todayIso}T00:00:00Z`).getTime();
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}
