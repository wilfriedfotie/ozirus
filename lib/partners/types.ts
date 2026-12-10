export type EmailStatus =
  | 'to_send'
  | 'sent'
  | 'replied'
  | 'bounced'
  | 'stop';

export type EmailReplyType =
  | ''
  | 'positive'
  | 'question'
  | 'not_interested'
  | 'out_of_office'
  | 'stop';

export type EmailTrackingStatus =
  | 'none'
  | 'sent'
  | 'delivered'
  | 'opened'
  | 'clicked'
  | 'bounced'
  | 'complained';

export interface EmailTrackingEvent {
  type: string;
  at: string;
  detail?: string;
}

export interface EmailIdea {
  angle: string;
  subject: string;
  body: string;
}

export interface CompanyAiBrief {
  sectorProblems: string[];
  whatToKnow: string[];
  howAiHelps: string[];
  approachAngles: string[];
  callOpener?: string;
  objections?: string[];
  emailIdeas?: EmailIdea[];
  rawMarkdown?: string;
}

export const EMAIL_TRACKING_LABELS: Record<EmailTrackingStatus, string> = {
  none: 'Non envoyé',
  sent: 'Envoyé',
  delivered: 'Délivré',
  opened: 'Ouvert',
  clicked: 'Cliqué',
  bounced: 'Bounce',
  complained: 'Plainte spam',
};

export type CallStatus =
  | 'to_call'
  | 'phone_missing'
  | 'no_answer'
  | 'callback'
  | 'interested'
  | 'meeting_booked'
  | 'not_interested'
  | 'stop';

export const EMAIL_STATUS_LABELS: Record<EmailStatus, string> = {
  to_send: 'À envoyer',
  sent: 'Envoyé',
  replied: 'Répondu',
  bounced: 'Bounce / Erreur',
  stop: 'STOP (Opposition)',
};

export const EMAIL_REPLY_LABELS: Record<EmailReplyType, string> = {
  '': 'Aucune réponse',
  positive: 'Intéressé / Positif',
  question: 'Question / À rappeler',
  not_interested: 'Pas intéressé',
  out_of_office: 'Absent / Congés',
  stop: 'STOP / Opposition',
};

export const CALL_STATUS_LABELS: Record<CallStatus, string> = {
  to_call: 'À appeler',
  phone_missing: 'Tél. à trouver',
  no_answer: 'Injoignable / Messagerie',
  callback: 'À rappeler',
  interested: 'Intéressé',
  meeting_booked: 'RDV pris',
  not_interested: 'Pas intéressé',
  stop: 'STOP (Opposition)',
};

export interface PartnerLead {
  id: string;
  // Colonnes Excel d'origine (24 colonnes)
  rowNumber?: string;
  country: string;
  company: string;
  website: string;
  sector: string;
  city: string;
  headcount: string;
  contactRole: string;
  email: string;
  phone: string;
  phoneType: string;
  emailSource: string;
  emailType: string;
  aiUseCase: string;
  emailSubject: string;
  hook: string;
  customOffer: string;
  personalizationLevel: string;

  // Workflow Mail + Call J+N
  emailStatus: EmailStatus;
  emailSentAt?: string; // ISO date string
  emailReply: EmailReplyType;
  emailReplyNote?: string;
  stopReceived: boolean;
  stopAt?: string;

  // Tracking Resend (délivrabilité, ouvertures, clics, bounces)
  lastResendMessageId?: string;
  emailTrackingStatus?: EmailTrackingStatus;
  emailDeliveredAt?: string;
  emailOpenedAt?: string;
  lastEmailOpenedAt?: string;
  emailOpenCount?: number;
  emailClickedAt?: string;
  emailClickCount?: number;
  lastClickedUrl?: string;
  emailBouncedAt?: string;
  emailBounceReason?: string;
  emailEvents?: EmailTrackingEvent[];

  // Analyse IA entreprise & secteur (générée en local via Claude, persistée en Firestore)
  aiBrief?: CompanyAiBrief;
  aiBriefUpdatedAt?: string;

  callStatus: CallStatus;
  callScheduledAt?: string; // ISO date (YYYY-MM-DD) — calculé automatiquement à emailSentAt + callDelayDays
  lastCallAt?: string;
  callAttempts: number;
  callNotes: string;

  // Organisation & attribution
  batchId?: string;
  batchName?: string;
  assignedSetterId?: string; // '' ou undefined = non attribué
  assignedAt?: string;

  // Clés normalisées pour dédoublonnage rapide
  normEmail: string;
  normDomain: string;
  normPhone: string;
  normCompanyCity: string;

  createdAt: string;
  updatedAt: string;
}

export type NewPartnerLeadInput = Omit<PartnerLead, 'id' | 'createdAt' | 'updatedAt'>;

export interface PartnerSetter {
  id: string;
  name: string;
  firstName: string;
  email: string;
  pin: string; // code d'accès simple (4-8 caractères)
  active: boolean;
  createdAt: string;
}

export interface PartnerBatch {
  id: string;
  name: string;
  fileName: string;
  totalRowsInFile: number;
  importedCount: number;
  skippedCount: number;
  stopBlockedCount: number;
  assignedSetterId?: string;
  createdAt: string;
}

export type LocalCliHarness = 'claude' | 'codex' | 'agy';

export const LOCAL_CLI_HARNESS_LABELS: Record<LocalCliHarness, string> = {
  claude: 'Claude Code',
  codex: 'Codex CLI',
  agy: 'Antigravity (AGY)',
};

export interface PartnerSettings {
  callDelayDays: number;
  emailTemplate: string;
  defaultSenderName: string;
  defaultReplyTo: string;
  localCliHarness?: LocalCliHarness;
}

export type DedupeReason =
  | 'stop'
  | 'already_contacted'
  | 'already_in_db'
  | 'duplicate_in_file';

export type DedupeMatchField = 'email' | 'phone' | 'domain' | 'company_city';

export interface DuplicateItem {
  incoming: NewPartnerLeadInput;
  reason: DedupeReason;
  matchField: DedupeMatchField;
  existingLead?: PartnerLead;
}

export interface ImportAnalysis {
  newLeads: NewPartnerLeadInput[];
  duplicates: DuplicateItem[];
  ignoredRowCount: number;
  stats: {
    totalValidRows: number;
    newCount: number;
    stopCount: number;
    alreadyContactedCount: number;
    alreadyInDbCount: number;
    duplicateInFileCount: number;
  };
}
