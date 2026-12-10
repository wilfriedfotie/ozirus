import * as XLSX from 'xlsx';
import { buildDedupeKeys, computeScheduledCallDate } from './dedupe';
import {
  CALL_STATUS_LABELS,
  EMAIL_REPLY_LABELS,
  EMAIL_STATUS_LABELS,
  type CallStatus,
  type EmailReplyType,
  type EmailStatus,
  type NewPartnerLeadInput,
  type PartnerLead,
  type PartnerSetter,
} from './types';

function normHeader(v: unknown): string {
  return String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanCell(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

function parseEmailStatus(raw: string, hasStop: boolean): EmailStatus {
  if (hasStop) return 'stop';
  const s = normHeader(raw);
  if (!s || s.includes('a envoyer') || s.includes('to send') || s === 'nouveau') return 'to_send';
  if (s.includes('stop') || s.includes('opposition') || s.includes('desinscrit')) return 'stop';
  if (s.includes('repondu') || s.includes('reponse') || s.includes('replied')) return 'replied';
  if (s.includes('bounce') || s.includes('erreur') || s.includes('invalide')) return 'bounced';
  if (s.includes('envoye') || s.includes('sent')) return 'sent';
  return 'to_send';
}

function parseEmailReply(raw: string, hasStop: boolean): EmailReplyType {
  if (hasStop) return 'stop';
  const s = normHeader(raw);
  if (!s) return '';
  if (s.includes('stop') || s.includes('opposition')) return 'stop';
  if (s.includes('positif') || s.includes('interesse') || s.includes('oui') || s.includes('rdv')) return 'positive';
  if (s.includes('pas interesse') || s.includes('non') || s.includes('refus')) return 'not_interested';
  if (s.includes('absent') || s.includes('conge') || s.includes('ooo')) return 'out_of_office';
  if (s.includes('question') || s.includes('rappel')) return 'question';
  return 'question';
}

function parseCallStatus(raw: string, phone: string, hasStop: boolean): CallStatus {
  if (hasStop) return 'stop';
  const s = normHeader(raw);
  if (s.includes('stop') || s.includes('opposition')) return 'stop';
  if (s.includes('rdv') || s.includes('meeting') || s.includes('booked')) return 'meeting_booked';
  if (s.includes('pas interesse') || s.includes('refus') || s.includes('perdu')) return 'not_interested';
  if (s.includes('interesse') || s.includes('chaud')) return 'interested';
  if (s.includes('rappeler') || s.includes('callback')) return 'callback';
  if (s.includes('injoignable') || s.includes('messagerie') || s.includes('nrp') || s.includes('repondeur')) return 'no_answer';
  if (s.includes('tel a trouver') || s.includes('a trouver') || s.includes('manquant')) return 'phone_missing';
  if (s.includes('a appeler') || s.includes('to call')) return phone ? 'to_call' : 'phone_missing';
  return phone ? 'to_call' : 'phone_missing';
}

function parseStopFlag(raw: string): boolean {
  const s = normHeader(raw);
  if (!s) return false;
  return ['oui', 'yes', 'true', '1', 'x', 'stop', 'opposition'].some((k) => s === k || s.includes('stop'));
}

function parseExcelDate(raw: unknown): string | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  if (typeof raw === 'number' && raw > 25000 && raw < 80000) {
    // Numéro de série Excel
    const date = new Date(Math.round((raw - 25569) * 86400 * 1000));
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  const str = String(raw).trim();
  if (!str) return undefined;
  // Format FR DD/MM/YYYY
  const fr = str.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if (fr) {
    const day = Number(fr[1]);
    const month = Number(fr[2]) - 1;
    const year = fr[3].length === 2 ? 2000 + Number(fr[3]) : Number(fr[3]);
    const d = new Date(Date.UTC(year, month, day));
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  return undefined;
}

type FieldKey =
  | 'rowNumber'
  | 'country'
  | 'company'
  | 'website'
  | 'sector'
  | 'city'
  | 'headcount'
  | 'contactRole'
  | 'email'
  | 'phone'
  | 'phoneType'
  | 'emailSource'
  | 'emailType'
  | 'aiUseCase'
  | 'emailStatus'
  | 'emailSentAt'
  | 'emailReply'
  | 'stopReceived'
  | 'callStatus'
  | 'callNotes'
  | 'emailSubject'
  | 'hook'
  | 'customOffer'
  | 'personalizationLevel';

function matchColumnField(header: string): FieldKey | null {
  const h = normHeader(header);
  if (!h) return null;
  if (h === 'n' || h === 'no' || h === 'num' || h === 'numero' || h === 'id') return 'rowNumber';
  if (h === 'pays' || h === 'country') return 'country';
  if (h.includes('entreprise') || h.includes('societe') || h === 'company' || h === 'nom') return 'company';
  if (h.includes('site web') || h === 'site' || h === 'website' || h === 'url') return 'website';
  if (h.includes('secteur') || h.includes('activite') || h === 'sector') return 'sector';
  if (h === 'ville' || h === 'city' || h === 'localisation') return 'city';
  if (h.includes('effectif') || h.includes('taille') || h.includes('employe')) return 'headcount';
  if (h.includes('contact') || h.includes('role') || h.includes('interlocuteur')) return 'contactRole';
  if (h.includes('source') && h.includes('email')) return 'emailSource';
  if (h.includes('type') && (h.includes('generique') || h.includes('nominatif') || h.includes('email'))) return 'emailType';
  if (h.includes('objet') && h.includes('email')) return 'emailSubject';
  if (h.includes('statut') && h.includes('email')) return 'emailStatus';
  if (h.includes('email') || h.includes('mail') || h.includes('courriel')) return 'email';
  if (h.includes('fixe') && h.includes('mobile')) return 'phoneType';
  if (h.includes('telephone') || h.includes('tel') || h.includes('phone') || h.includes('cold call')) return 'phone';
  if (h.includes('cas d usage') || h.includes('cas usage') || h.includes('usage ia')) return 'aiUseCase';
  if (h.includes('date d envoi') || h.includes('date envoi') || h.includes('envoye le')) return 'emailSentAt';
  if (h === 'reponse' || h.includes('reponse email')) return 'emailReply';
  if (h.includes('opposition') || h.includes('stop')) return 'stopReceived';
  if (h.includes('statut') && h.includes('appel')) return 'callStatus';
  if (h.includes('notes') && h.includes('appel')) return 'callNotes';
  if (h.includes('accroche') || h.includes('1re phrase') || h.includes('hook')) return 'hook';
  if (h.includes('offre') && (h.includes('ozirus') || h.includes('mesure'))) return 'customOffer';
  if (h.includes('niveau') && h.includes('personnalisation')) return 'personalizationLevel';
  return null;
}

function isSecondaryTableHeader(row: unknown[]): boolean {
  const c0 = normHeader(row[0]);
  const c1 = normHeader(row[1]);
  if (c0 === 'pays' && (c1.includes('regle') || c1.includes('source'))) return true;
  if (c0 === 'secteur' && c1.includes('probleme')) return true;
  if (c0.startsWith('modele') && c0.includes('personnaliser')) return true;
  if (c0 === 'tarifs' && c1.includes('definir')) return true;
  return false;
}

export interface ParsedSpreadsheetResult {
  rows: NewPartnerLeadInput[];
  ignoredRowCount: number;
  sheetName: string;
}

export function parseLeadsFromMatrix(
  matrix: unknown[][],
  callDelayDays = 3,
  sheetName = 'Feuille 1'
): ParsedSpreadsheetResult {
  // 1. Trouver la ligne d'en-tête (celle qui contient Entreprise + Email ou Téléphone)
  let headerRowIdx = -1;
  let colMap = new Map<number, FieldKey>();

  for (let i = 0; i < Math.min(matrix.length, 25); i++) {
    const row = matrix[i];
    if (!Array.isArray(row)) continue;
    const candidate = new Map<number, FieldKey>();
    for (let c = 0; c < row.length; c++) {
      const field = matchColumnField(cleanCell(row[c]));
      if (field && !Array.from(candidate.values()).includes(field)) {
        candidate.set(c, field);
      }
    }
    const fields = new Set(candidate.values());
    if (fields.has('company') && (fields.has('email') || fields.has('phone') || fields.has('sector'))) {
      headerRowIdx = i;
      colMap = candidate;
      break;
    }
  }

  if (headerRowIdx === -1) {
    throw new Error(
      "Impossible de trouver les colonnes attendues (ex: 'Entreprise', 'Email trouvé', 'Téléphone (cold call)'). Vérifiez le fichier Excel/CSV."
    );
  }

  const rows: NewPartnerLeadInput[] = [];
  let ignoredRowCount = 0;

  for (let r = headerRowIdx + 1; r < matrix.length; r++) {
    const rawRow = matrix[r];
    if (!Array.isArray(rawRow)) continue;

    // Arrêter si on atteint une table annexe (RGPD, Sources, Modèle email, Secteurs...)
    if (isSecondaryTableHeader(rawRow)) {
      ignoredRowCount += matrix.length - r;
      break;
    }

    const get = (field: FieldKey): string => {
      for (const [colIdx, key] of colMap.entries()) {
        if (key === field) return cleanCell(rawRow[colIdx]);
      }
      return '';
    };

    const getRaw = (field: FieldKey): unknown => {
      for (const [colIdx, key] of colMap.entries()) {
        if (key === field) return rawRow[colIdx];
      }
      return '';
    };

    const company = get('company');
    const email = get('email');
    const phone = get('phone');
    const website = get('website');
    const sector = get('sector');

    // Ignorer les lignes vides ou notes de bas de tableau
    if (!company || company.length > 160 || (!email && !phone && !website && !sector)) {
      const hasAnyContent = rawRow.some((cell) => cleanCell(cell) !== '');
      if (hasAnyContent) ignoredRowCount++;
      continue;
    }

    const stopReceived =
      parseStopFlag(get('stopReceived')) ||
      normHeader(get('emailStatus')).includes('stop') ||
      normHeader(get('callStatus')).includes('stop');

    const emailSentAt = parseExcelDate(getRaw('emailSentAt'));
    const emailStatus = parseEmailStatus(get('emailStatus'), stopReceived);
    const emailReply = parseEmailReply(get('emailReply'), stopReceived);
    const callStatus = parseCallStatus(get('callStatus'), phone, stopReceived);
    const city = get('city');

    const callScheduledAt =
      emailSentAt && !stopReceived
        ? computeScheduledCallDate(emailSentAt, callDelayDays)
        : undefined;

    const dedupeKeys = buildDedupeKeys({
      email,
      website,
      phone,
      company,
      city,
    });

    rows.push({
      rowNumber: get('rowNumber') || undefined,
      country: get('country') || 'France',
      company,
      website,
      sector,
      city,
      headcount: get('headcount'),
      contactRole: get('contactRole'),
      email,
      phone,
      phoneType: get('phoneType'),
      emailSource: get('emailSource'),
      emailType: get('emailType'),
      aiUseCase: get('aiUseCase'),
      emailSubject: get('emailSubject'),
      hook: get('hook'),
      customOffer: get('customOffer'),
      personalizationLevel: get('personalizationLevel'),
      emailStatus,
      emailSentAt,
      emailReply,
      stopReceived,
      stopAt: stopReceived ? new Date().toISOString() : undefined,
      callStatus,
      callScheduledAt,
      callAttempts: 0,
      callNotes: get('callNotes'),
      ...dedupeKeys,
    });
  }

  return { rows, ignoredRowCount, sheetName };
}

export function parseLeadsFromWorkbook(
  workbook: XLSX.WorkBook,
  callDelayDays = 3
): ParsedSpreadsheetResult {
  let lastError: Error | null = null;
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      raw: true,
    });
    try {
      const parsed = parseLeadsFromMatrix(matrix, callDelayDays, sheetName);
      if (parsed.rows.length > 0) return parsed;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }
  throw lastError ?? new Error('Aucun contact valide trouvé dans le fichier.');
}

export async function parseLeadsFromFile(
  file: File,
  callDelayDays = 3
): Promise<ParsedSpreadsheetResult> {
  const isCsv = file.name.toLowerCase().endsWith('.csv') || file.type === 'text/csv';
  if (isCsv) {
    const text = await file.text();
    return parseLeadsFromCsvText(text, callDelayDays);
  }
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  return parseLeadsFromWorkbook(workbook, callDelayDays);
}

export function parseLeadsFromCsvText(
  csvText: string,
  callDelayDays = 3
): ParsedSpreadsheetResult {
  // Supporte les CSV français séparés par `;` autant que `,`
  const workbook = XLSX.read(csvText, { type: 'string' });
  return parseLeadsFromWorkbook(workbook, callDelayDays);
}

export function exportLeadsToXlsx(
  leads: PartnerLead[],
  setters: PartnerSetter[],
  fileName = `ozirus-leads-${new Date().toISOString().slice(0, 10)}.xlsx`
) {
  const setterMap = new Map(setters.map((s) => [s.id, s.name]));
  const rows = leads.map((lead, idx) => ({
    'N°': lead.rowNumber || String(idx + 1),
    Pays: lead.country,
    Entreprise: lead.company,
    'Site web': lead.website,
    Secteur: lead.sector,
    Ville: lead.city,
    'Effectif estimé': lead.headcount,
    'Contact (rôle)': lead.contactRole,
    'Email trouvé': lead.email,
    'Téléphone (cold call)': lead.phone,
    'Fixe / Mobile': lead.phoneType,
    "Source de l'email (URL de la page)": lead.emailSource,
    'Type (générique / nominatif)': lead.emailType,
    "Cas d'usage IA probable": lead.aiUseCase,
    'Statut email': EMAIL_STATUS_LABELS[lead.emailStatus] || lead.emailStatus,
    "Date d'envoi": lead.emailSentAt ? lead.emailSentAt.slice(0, 10) : '',
    'Délivré le': lead.emailDeliveredAt ? lead.emailDeliveredAt.slice(0, 16).replace('T', ' ') : '',
    'Ouvert (nb)': lead.emailOpenCount || 0,
    'Ouvert le': lead.emailOpenedAt ? lead.emailOpenedAt.slice(0, 16).replace('T', ' ') : '',
    'Cliqué (nb)': lead.emailClickCount || 0,
    Réponse: EMAIL_REPLY_LABELS[lead.emailReply] || lead.emailReply || '',
    'Opposition reçue (STOP)': lead.stopReceived ? 'STOP' : '',
    'Statut appel': CALL_STATUS_LABELS[lead.callStatus] || lead.callStatus,
    'Appel prévu le': lead.callScheduledAt || '',
    "Notes d'appel": lead.callNotes,
    'Objet email (personnalisé)': lead.emailSubject,
    'Accroche (1re phrase email/appel)': lead.hook,
    'Offre sur mesure Ozirus': lead.customOffer,
    'Niveau de personnalisation': lead.personalizationLevel,
    Setter: lead.assignedSetterId ? setterMap.get(lead.assignedSetterId) || '' : '',
    Lot: lead.batchName || '',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
  XLSX.writeFile(wb, fileName);
}
