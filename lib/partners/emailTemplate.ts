import type { PartnerLead, PartnerSetter, PartnerSettings } from './types';

export const DEFAULT_EMAIL_TEMPLATE = `Bonjour,

Je suis {prenom_setter} d'Ozirus Agency. Nous installons des agents IA et des automatisations (WhatsApp, relances clients, devis, CRM) dans des PME, sans refonte de vos outils.

{accroche}

{offre}

Seriez-vous disponible cette semaine ou la suivante pour un diagnostic gratuit de 30 minutes ?

Cordialement,
{nom_setter} – Ozirus Agency – https://ozirus.agency – {email_reponse}

—
Je vous écris à titre professionnel, car votre adresse est publiée sur {source}. Ozirus Agency est responsable de ce traitement. Pour ne plus recevoir de messages, répondez « STOP » : votre adresse sera supprimée. Vous disposez d'un droit d'accès, de rectification et d'opposition ({email_reponse}).`;

export const DEFAULT_PARTNER_SETTINGS: PartnerSettings = {
  callDelayDays: 3,
  emailTemplate: DEFAULT_EMAIL_TEMPLATE,
  defaultSenderName: 'Ozirus Agency',
  defaultReplyTo: 'info.ozirus@gmail.com',
  localCliHarness: 'claude',
};

export function renderLeadEmail(
  lead: PartnerLead,
  settings: PartnerSettings,
  setter?: PartnerSetter | null
): { subject: string; body: string } {
  const senderFullName = setter?.name?.trim() || settings.defaultSenderName || 'Ozirus Agency';
  const senderFirstName =
    setter?.firstName?.trim() ||
    senderFullName.split(/\s+/)[0] ||
    'L\'équipe';
  const replyTo = setter?.email?.trim() || settings.defaultReplyTo || 'info.ozirus@gmail.com';

  const fallbackAccroche = `Pour une entreprise comme ${lead.company}${lead.sector ? ` (${lead.sector})` : ''}, les gains se trouvent souvent dans ${lead.aiUseCase || 'la qualification des demandes entrantes et les relances clients'}.`;
  const fallbackOffre = `Je vous propose 30 minutes pour repérer 2 ou 3 cas d'usage chiffrés. Gratuit, sans engagement.`;

  const subject =
    lead.emailSubject?.trim() ||
    `${lead.company} – gagner du temps avec l'IA (diagnostic gratuit)`;

  const source = lead.emailSource?.trim() || lead.website?.trim() || 'votre site internet public';

  const replacements: Record<string, string> = {
    '{Entreprise}': lead.company || '',
    '{entreprise}': lead.company || '',
    '{secteur}': lead.sector || 'votre secteur',
    '{ville}': lead.city || '',
    '{cas_usage}': lead.aiUseCase || 'l\'automatisation des tâches répétitives',
    '{accroche}': lead.hook?.trim() || fallbackAccroche,
    '{offre}': lead.customOffer?.trim() || fallbackOffre,
    '{source}': source,
    '{prenom_setter}': senderFirstName,
    '{nom_setter}': senderFullName,
    '{email_reponse}': replyTo,
  };

  let body = settings.emailTemplate || DEFAULT_EMAIL_TEMPLATE;
  for (const [token, value] of Object.entries(replacements)) {
    body = body.split(token).join(value);
  }

  return { subject, body };
}
