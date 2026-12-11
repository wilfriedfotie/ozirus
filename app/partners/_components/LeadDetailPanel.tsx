'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Brain,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Lightbulb,
  Mail,
  MapPin,
  MousePointerClick,
  Phone,
  PhoneCall,
  Save,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Terminal,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { ADMIN, inputStyle, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import { DISPLAY } from './theme';
import { Select } from '@/components/forms/Select';
import { buildDedupeKeys, computeScheduledCallDate, daysUntilCall, isReadyToCall } from '@/lib/partners/dedupe';
import { normalizeReplyTo, renderLeadEmail } from '@/lib/partners/emailTemplate';
import {
  CALL_STATUS_LABELS,
  EMAIL_REPLY_LABELS,
  EMAIL_STATUS_LABELS,
  LOCAL_CLI_HARNESS_LABELS,
  type CallStatus,
  type CompanyAiBrief,
  type EmailReplyType,
  type EmailStatus,
  type PartnerLead,
  type PartnerSetter,
  type PartnerSettings,
} from '@/lib/partners/types';

interface Props {
  lead: PartnerLead;
  settings: PartnerSettings;
  setters: PartnerSetter[];
  currentSetter: PartnerSetter | null;
  isAdmin: boolean;
  isLocalhost?: boolean;
  emailConfigured: boolean;
  onUpdateLead: (id: string, patch: Partial<PartnerLead>) => Promise<void>;
  onDeleteLead?: (id: string) => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

export function LeadDetailPanel({
  lead,
  settings,
  setters,
  currentSetter,
  isAdmin,
  isLocalhost = false,
  emailConfigured,
  onUpdateLead,
  onDeleteLead,
  onToast,
}: Props) {
  const assignedSetter = useMemo(
    () => setters.find((s) => s.id === lead.assignedSetterId) || currentSetter || null,
    [setters, lead.assignedSetterId, currentSetter]
  );

  const generated = useMemo(
    () => renderLeadEmail(lead, settings, assignedSetter),
    [lead, settings, assignedSetter]
  );

  const [subject, setSubject] = useState(generated.subject);
  const [body, setBody] = useState(generated.body);
  const [phone, setPhone] = useState(lead.phone || '');
  const [callStatus, setCallStatus] = useState<CallStatus>(lead.callStatus);
  const [callScheduledAt, setCallScheduledAt] = useState(lead.callScheduledAt || '');
  const [callNotes, setCallNotes] = useState(lead.callNotes || '');
  const [emailReply, setEmailReply] = useState<EmailReplyType>(lead.emailReply || '');
  const [sending, setSending] = useState(false);
  const [savingCall, setSavingCall] = useState(false);
  const [copied, setCopied] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const analyzeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setSubject(generated.subject);
    setBody(generated.body);
    setPhone(lead.phone || '');
    setCallStatus(lead.callStatus);
    setCallScheduledAt(lead.callScheduledAt || '');
    setCallNotes(lead.callNotes || '');
    setEmailReply(lead.emailReply || '');
    if (analyzeAbortRef.current) {
      analyzeAbortRef.current.abort();
      analyzeAbortRef.current = null;
      setAnalyzing(false);
    }
  }, [lead.id, generated.subject, generated.body, lead.phone, lead.callStatus, lead.callScheduledAt, lead.callNotes, lead.emailReply]);

  const readyToCall = isReadyToCall(lead);
  const daysLeft = daysUntilCall(lead);

  const handleSendEmailAuto = async () => {
    if (lead.stopReceived) {
      onToast('error', 'Ce contact a demandé STOP (opposition). Envoi bloqué.');
      return;
    }
    if (!lead.email) {
      onToast('error', 'Aucune adresse email sur ce contact.');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/partners/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          to: lead.email,
          subject,
          text: body,
          replyTo: assignedSetter?.email || normalizeReplyTo(settings.defaultReplyTo),
          senderName: assignedSetter?.name || settings.defaultSenderName,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onToast('error', data?.error || "Impossible d'envoyer l'email.");
        return;
      }

      const now = new Date().toISOString();
      const scheduled = computeScheduledCallDate(now, settings.callDelayDays);
      await onUpdateLead(lead.id, {
        emailStatus: 'sent',
        emailSentAt: now,
        emailSubject: subject,
        callScheduledAt: scheduled,
        lastResendMessageId: data?.messageId || lead.lastResendMessageId,
        emailTrackingStatus: 'sent',
      });
      onToast(
        'success',
        `Email envoyé à ${lead.company} ! Appel planifié le ${scheduled} (J+${settings.callDelayDays}).`
      );
    } catch {
      onToast('error', 'Erreur réseau lors de l\'envoi de l\'email.');
    } finally {
      setSending(false);
    }
  };

  const handleMarkEmailSentManually = async () => {
    if (lead.stopReceived) {
      onToast('error', 'Contact en opposition STOP.');
      return;
    }
    const now = new Date().toISOString();
    const scheduled = computeScheduledCallDate(now, settings.callDelayDays);
    await onUpdateLead(lead.id, {
      emailStatus: 'sent',
      emailSentAt: now,
      emailSubject: subject,
      callScheduledAt: scheduled,
    });
    onToast('success', `Marqué envoyé — appel planifié le ${scheduled} (J+${settings.callDelayDays}).`);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(`Objet : ${subject}\n\n${body}`);
      setCopied(true);
      onToast('info', 'Email copié dans le presse-papiers.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast('error', 'Impossible de copier.');
    }
  };

  const handleReplyChange = async (nextReply: EmailReplyType) => {
    setEmailReply(nextReply);
    if (nextReply === 'stop') {
      await handleMarkStop();
      return;
    }
    const nextEmailStatus: EmailStatus = nextReply ? 'replied' : lead.emailSentAt ? 'sent' : lead.emailStatus;
    const patch: Partial<PartnerLead> = {
      emailReply: nextReply,
      emailStatus: nextEmailStatus,
    };
    if (nextReply === 'positive' || nextReply === 'question') {
      patch.callScheduledAt = new Date().toISOString().slice(0, 10);
    }
    if (nextReply === 'not_interested') {
      patch.callStatus = 'not_interested';
    }
    await onUpdateLead(lead.id, patch);
    onToast('success', 'Statut de réponse mis à jour.');
  };

  const handleSaveCall = async (incrementAttempt = false) => {
    setSavingCall(true);
    try {
      const trimmedPhone = phone.trim();
      const nextStatus: CallStatus =
        callStatus === 'phone_missing' && trimmedPhone ? 'to_call' : callStatus;

      const keys = buildDedupeKeys({
        email: lead.email,
        website: lead.website,
        phone: trimmedPhone,
        company: lead.company,
        city: lead.city,
      });

      const patch: Partial<PartnerLead> = {
        phone: trimmedPhone,
        callStatus: nextStatus,
        callScheduledAt: callScheduledAt || undefined,
        callNotes,
        ...keys,
      };
      if (incrementAttempt) {
        patch.callAttempts = (lead.callAttempts || 0) + 1;
        patch.lastCallAt = new Date().toISOString();
      }
      if (nextStatus === 'stop') {
        patch.stopReceived = true;
        patch.stopAt = new Date().toISOString();
        patch.emailStatus = 'stop';
      }

      await onUpdateLead(lead.id, patch);
      onToast('success', incrementAttempt ? 'Appel enregistré.' : 'Fiche appel enregistrée.');
    } finally {
      setSavingCall(false);
    }
  };

  const handleAnalyzeCompany = async () => {
    analyzeAbortRef.current?.abort();
    const controller = new AbortController();
    analyzeAbortRef.current = controller;
    setAnalyzing(true);

    try {
      const activeHarness = settings.localCliHarness || 'claude';
      const res = await fetch('/api/partners/local-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          tool: activeHarness,
          company: lead.company,
          sector: lead.sector,
          city: lead.city,
          country: lead.country,
          website: lead.website,
          headcount: lead.headcount,
          aiUseCase: lead.aiUseCase,
        }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        onToast('error', err?.error || 'Impossible de lancer le harness IA local.');
        setAnalyzing(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const chunks = buf.split('\n\n');
        buf = chunks.pop() || '';

        for (const chunk of chunks) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const evt = JSON.parse(line.slice(5).trim()) as {
              type: string;
              text?: string;
              message?: string;
              brief?: CompanyAiBrief | null;
              rawMarkdown?: string;
            };
            if (evt.type === 'error') {
              onToast('error', evt.message || 'Erreur Claude');
            } else if (evt.type === 'done') {
              if (evt.brief) {
                await onUpdateLead(lead.id, {
                  aiBrief: evt.brief,
                  aiBriefUpdatedAt: new Date().toISOString(),
                });
                onToast('success', `Analyse commerciale enregistrée pour ${lead.company} !`);
              } else if (evt.rawMarkdown) {
                await onUpdateLead(lead.id, {
                  aiBrief: {
                    sectorProblems: [],
                    whatToKnow: [],
                    howAiHelps: [],
                    approachAngles: [],
                    rawMarkdown: evt.rawMarkdown,
                  },
                  aiBriefUpdatedAt: new Date().toISOString(),
                });
                onToast('info', 'Analyse brute enregistrée.');
              }
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        onToast('error', "Erreur pendant l'analyse Claude.");
      }
    } finally {
      setAnalyzing(false);
      analyzeAbortRef.current = null;
    }
  };

  const handleStopAnalyze = () => {
    analyzeAbortRef.current?.abort();
    analyzeAbortRef.current = null;
    setAnalyzing(false);
  };

  const handleMarkStop = async () => {
    const now = new Date().toISOString();
    await onUpdateLead(lead.id, {
      stopReceived: true,
      stopAt: now,
      emailStatus: 'stop',
      emailReply: 'stop',
      callStatus: 'stop',
    });
    onToast('info', `${lead.company} marqué STOP — protégé de tout futur import/contact.`);
  };

  const websiteHref = lead.website
    ? lead.website.startsWith('http')
      ? lead.website
      : `https://${lead.website.split(' ')[0]}`
    : '';

  const searchQuery = encodeURIComponent(`${lead.company} ${lead.city}`.trim());
  const mailtoHref = `mailto:${encodeURIComponent(lead.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 32 }}>
      {/* ─── EN-TÊTE ENTREPRISE ─────────────────────────────── */}
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${lead.stopReceived ? '#FCA5A5' : ADMIN.border}`,
          borderRadius: 16,
          padding: 20,
          boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em', color: ADMIN.ink, margin: 0 }}>{lead.company}</h2>
              {lead.personalizationLevel && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: lead.personalizationLevel.toLowerCase().includes('spécifique') ? '#EDE9FE' : '#F1F5F9',
                    color: lead.personalizationLevel.toLowerCase().includes('spécifique') ? '#6D28D9' : '#475569',
                  }}
                >
                  {lead.personalizationLevel}
                </span>
              )}
              {lead.stopReceived && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: '#FEE2E2',
                    color: '#B91C1C',
                  }}
                >
                  STOP — OPPOSITION
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 8, fontSize: 12, color: ADMIN.muted }}>
              {lead.sector && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Building2 size={13} /> {lead.sector}
                </span>
              )}
              {(lead.city || lead.country) && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={13} /> {[lead.city, lead.country].filter(Boolean).join(', ')}
                </span>
              )}
              {lead.headcount && lead.headcount !== 'n.c.' && (
                <span>Effectif : {lead.headcount}</span>
              )}
              {lead.contactRole && (
                <span style={{ color: ADMIN.ink, fontWeight: 700 }}>
                  Contact : {lead.contactRole}
                </span>
              )}
              {websiteHref && (
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: ADMIN.primary, fontWeight: 700, textDecoration: 'none' }}
                >
                  <Globe size={13} /> {lead.website} <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!lead.stopReceived && (
              <button
                type="button"
                onClick={handleMarkStop}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid #FECACA',
                  background: '#FEF2F2',
                  color: '#DC2626',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                <Ban size={13} /> Opposition (STOP)
              </button>
            )}
            {isAdmin && onDeleteLead && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Supprimer définitivement ${lead.company} ?`)) {
                    onDeleteLead(lead.id);
                  }
                }}
                title="Supprimer ce contact"
                style={{
                  padding: 8,
                  borderRadius: 10,
                  border: `1px solid ${ADMIN.border}`,
                  background: '#FFF',
                  color: '#94A3B8',
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Attribution admin + Timeline process */}
        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: `1px solid ${ADMIN.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 11, fontWeight: 700 }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: lead.emailStatus === 'sent' || lead.emailStatus === 'replied' ? '#DCFCE7' : '#F1F5F9',
                color: lead.emailStatus === 'sent' || lead.emailStatus === 'replied' ? '#15803D' : '#475569',
              }}
            >
              1. Email : {EMAIL_STATUS_LABELS[lead.emailStatus]}
              {lead.emailSentAt ? ` (${lead.emailSentAt.slice(0, 10)})` : ''}
            </span>
            <span style={{ color: '#CBD5E1' }}>→</span>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: readyToCall ? '#EDE9FE' : '#F1F5F9',
                color: readyToCall ? '#6D28D9' : '#475569',
              }}
            >
              2. Appel : {CALL_STATUS_LABELS[lead.callStatus]}
              {lead.callScheduledAt
                ? daysLeft !== null && daysLeft > 0
                  ? ` (dans ${daysLeft}j · ${lead.callScheduledAt})`
                  : ` (${lead.callScheduledAt})`
                : ''}
            </span>
          </div>

          {isAdmin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 190 }}>
              <UserCheck size={14} color={ADMIN.muted} />
              <div style={{ flex: 1 }}>
                <Select
                  value={lead.assignedSetterId || ''}
                  onChange={(val) =>
                    onUpdateLead(lead.id, {
                      assignedSetterId: val,
                      assignedAt: val ? new Date().toISOString() : '',
                    })
                  }
                  options={[
                    { value: '', label: 'Non attribué' },
                    ...setters.map((s) => ({
                      value: s.id,
                      label: `${s.name}${!s.active ? ' (inactif)' : ''}`,
                    })),
                  ]}
                  style={{ padding: '7px 10px', fontSize: 12 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── ARGUMENTAIRE IA / SCRIPT ───────────────────────── */}
      {(lead.hook || lead.customOffer || lead.aiUseCase) && (
        <div
          style={{
            background: '#F8F7FF',
            border: '1px solid #DDD6FE',
            borderRadius: 16,
            padding: 18,
          }}
        >
          <div style={{ ...sectionTitle, color: '#6D28D9', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Sparkles size={13} /> Script & Angle sur mesure Ozirus
          </div>
          {lead.hook && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#5B21B6', marginBottom: 3 }}>Accroche (1re phrase email / appel)</div>
              <div style={{ fontSize: 13, color: ADMIN.ink, lineHeight: 1.5, fontWeight: 600 }}>« {lead.hook} »</div>
            </div>
          )}
          {lead.customOffer && (
            <div style={{ marginBottom: lead.aiUseCase ? 10 : 0 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#5B21B6', marginBottom: 3 }}>Offre sur mesure Ozirus</div>
              <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.55 }}>{lead.customOffer}</div>
            </div>
          )}
          {lead.aiUseCase && (
            <div style={{ fontSize: 12, color: ADMIN.muted }}>
              <strong>Cas d&apos;usage IA :</strong> {lead.aiUseCase}
            </div>
          )}
        </div>
      )}

      {/* ─── INTELLIGENCE SECTEUR & ANGLE D'APPROCHE (CLAUDE LOCAL) ─── */}
      {(isLocalhost || lead.aiBrief) && (
        <div
          style={{
            background: '#FFF',
            border: `1px solid ${ADMIN.border}`,
            borderRadius: 16,
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ ...sectionTitle, color: ADMIN.ink, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <Brain size={14} color={ADMIN.primary} /> Intelligence Secteur &amp; Angle d&apos;approche
              </div>
              <div style={{ fontSize: 11, color: ADMIN.muted }}>
                {lead.aiBriefUpdatedAt
                  ? `Analysé le ${lead.aiBriefUpdatedAt.slice(0, 16).replace('T', ' ')} · Visible par les setters`
                  : 'Problèmes du secteur, ce qu’il faut savoir, comment l’IA les aide et angle d’attaque'}
              </div>
            </div>

            {isLocalhost && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleAnalyzeCompany}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 10,
                    border: 'none',
                    background: ADMIN.primary,
                    color: '#FFF',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: analyzing ? 'not-allowed' : 'pointer',
                    opacity: analyzing ? 0.65 : 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Sparkles size={13} />
                  {analyzing
                    ? 'Analyse en cours...'
                    : lead.aiBrief
                    ? 'Actualiser l\'analyse IA'
                    : 'Analyser l\'entreprise (IA)'}
                </button>
                {analyzing && (
                  <button
                    type="button"
                    onClick={handleStopAnalyze}
                    style={{
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: '1px solid #FECACA',
                      background: '#FEF2F2',
                      color: '#DC2626',
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Square size={12} /> Stop
                  </button>
                )}
              </div>
            )}
          </div>

          {analyzing && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: '#F5F3FF',
                border: '1px solid #DDD6FE',
                color: '#5B21B6',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Sparkles size={14} /> Analyse en cours sur {lead.company} ({LOCAL_CLI_HARNESS_LABELS[settings.localCliHarness || 'claude']})…
            </div>
          )}

          {lead.aiBrief && (
            lead.aiBrief.rawMarkdown ? (
              <div style={{ fontSize: 12, color: ADMIN.ink, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {lead.aiBrief.rawMarkdown}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {lead.aiBrief.callOpener && (
                  <div style={{ padding: '10px 14px', borderRadius: 10, background: '#F5F3FF', border: '1px solid #DDD6FE' }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: '#6D28D9', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                      Phrase d&apos;ouverture recommandée au téléphone
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: ADMIN.ink, lineHeight: 1.5 }}>
                      « {lead.aiBrief.callOpener} »
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  {lead.aiBrief.sectorProblems.length > 0 && (
                    <div style={{ padding: 12, borderRadius: 12, background: '#FEF2F2', border: '1px solid #FECACA' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#B91C1C', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                        <ShieldAlert size={13} /> Problèmes rencontrés par ce secteur
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#334155', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {lead.aiBrief.sectorProblems.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  )}

                  {lead.aiBrief.whatToKnow.length > 0 && (
                    <div style={{ padding: 12, borderRadius: 12, background: '#FFFBEB', border: '1px solid #FDE68A' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#92400E', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                        <Lightbulb size={13} /> Ce qu&apos;on doit savoir avant d&apos;appeler
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#334155', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {lead.aiBrief.whatToKnow.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  )}

                  {lead.aiBrief.howAiHelps.length > 0 && (
                    <div style={{ padding: 12, borderRadius: 12, background: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#15803D', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                        <Sparkles size={13} /> Comment l&apos;IA peut vraiment les aider
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#334155', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {lead.aiBrief.howAiHelps.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  )}

                  {lead.aiBrief.approachAngles.length > 0 && (
                    <div style={{ padding: 12, borderRadius: 12, background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#1D4ED8', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                        <Compass size={13} /> Sur quel angle les aborder
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#334155', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {lead.aiBrief.approachAngles.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {lead.aiBrief.objections && lead.aiBrief.objections.length > 0 && (
                  <div style={{ padding: 12, borderRadius: 12, background: ADMIN.surface, border: `1px solid ${ADMIN.border}` }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: ADMIN.ink, marginBottom: 6 }}>
                      Objections probables &amp; réponses rapides
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: ADMIN.muted, lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {lead.aiBrief.objections.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}

                {lead.aiBrief.emailIdeas && lead.aiBrief.emailIdeas.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: ADMIN.ink, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={13} color={ADMIN.primary} /> Idées d&apos;emails proposées (1 clic pour charger dans l&apos;éditeur)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                      {lead.aiBrief.emailIdeas.map((idea, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: 12,
                            borderRadius: 12,
                            background: '#FAFAFF',
                            border: '1px solid #DDD6FE',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          <div style={{ fontSize: 10, fontWeight: 800, color: '#6D28D9', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {idea.angle}
                          </div>
                          <div style={{ fontSize: 12, fontWeight: 800, color: ADMIN.ink }}>
                            {idea.subject}
                          </div>
                          <div style={{ fontSize: 11, color: '#334155', lineHeight: 1.5, whiteSpace: 'pre-wrap', flex: 1 }}>
                            {idea.body}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const setterName = assignedSetter?.name || settings.defaultSenderName || 'Ozirus Agency';
                              const replyTo = assignedSetter?.email || normalizeReplyTo(settings.defaultReplyTo);
                              const source = lead.emailSource?.trim() || lead.website?.trim() || 'votre site internet public';
                              const rgpdFooter = `\n\nCordialement,\n${setterName} – Ozirus Agency – https://ozirus.agency – ${replyTo}\n\n—\nJe vous écris à titre professionnel, car votre adresse est publiée sur ${source}. Ozirus Agency est responsable de ce traitement. Pour ne plus recevoir de messages, répondez « STOP » : votre adresse sera supprimée. Vous disposez d'un droit d'accès, de rectification et d'opposition (${replyTo}).`;
                              setSubject(idea.subject);
                              setBody(`${idea.body.trim()}${rgpdFooter}`);
                              onToast('info', `Idée « ${idea.angle} » chargée dans l'éditeur d'email ci-dessous !`);
                            }}
                            style={{
                              marginTop: 4,
                              padding: '7px 10px',
                              borderRadius: 8,
                              border: `1px solid ${ADMIN.primary}`,
                              background: '#FFF',
                              color: ADMIN.primary,
                              fontSize: 11,
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            Utiliser cet email
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* ─── ÉTAPE 1 : EMAIL ────────────────────────────────── */}
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${ADMIN.border}`,
          borderRadius: 16,
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ ...sectionTitle, marginBottom: 0, display: 'flex', alignItems: 'center', gap: 6, color: ADMIN.ink }}>
            <Mail size={14} color={ADMIN.primary} /> Étape 1 — Email de prospection
          </div>
          <div style={{ fontSize: 12, color: ADMIN.muted }}>
            <strong>{lead.email || 'Aucun email'}</strong>
            {lead.emailType ? ` · ${lead.emailType}` : ''}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={labelStyle}>Objet de l&apos;email</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Corps du message (inclut la mention RGPD &amp; STOP)</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={9}
              style={{ ...inputStyle, fontFamily: 'inherit', lineHeight: 1.5, resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              disabled={sending || lead.stopReceived || !lead.email}
              onClick={handleSendEmailAuto}
              style={{
                ...primaryBtnStyle,
                width: 'auto',
                padding: '11px 18px',
                fontSize: 13,
                opacity: sending || lead.stopReceived || !lead.email ? 0.55 : 1,
                cursor: sending || lead.stopReceived || !lead.email ? 'not-allowed' : 'pointer',
              }}
            >
              <Send size={14} />
              {sending
                ? 'Envoi en cours...'
                : lead.emailStatus === 'sent'
                ? 'Renvoyer l\'email'
                : 'Envoyer l\'email automatiquement'}
            </button>

            <button
              type="button"
              disabled={lead.stopReceived}
              onClick={handleMarkEmailSentManually}
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                border: `1px solid ${ADMIN.border}`,
                background: '#FFF',
                color: ADMIN.ink,
                fontSize: 12,
                fontWeight: 700,
                cursor: lead.stopReceived ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CheckCircle2 size={14} color="#16A34A" /> Marquer envoyé (J+{settings.callDelayDays})
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              style={{
                padding: '11px 12px',
                borderRadius: 10,
                border: `1px solid ${ADMIN.border}`,
                background: ADMIN.surface,
                color: ADMIN.muted,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {copied ? <Check size={14} color="#16A34A" /> : <Copy size={14} />}
              {copied ? 'Copié' : 'Copier'}
            </button>

            {lead.email && !lead.stopReceived && (
              <a
                href={mailtoHref}
                style={{
                  padding: '11px 12px',
                  borderRadius: 10,
                  border: `1px solid ${ADMIN.border}`,
                  background: ADMIN.surface,
                  color: ADMIN.muted,
                  fontSize: 12,
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <ExternalLink size={13} /> Mailto
              </a>
            )}
          </div>

          {!emailConfigured && (
            <div
              style={{
                fontSize: 11,
                color: '#92400E',
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                borderRadius: 10,
                padding: '8px 12px',
              }}
            >
              Envoi auto non encore configuré côté serveur (ajoutez <code>RESEND_API_KEY</code> + <code>PARTNERS_EMAIL_FROM</code> ou les variables <code>SMTP_*</code> dans <code>.env.local</code> — voir l&apos;onglet Réglages). Vous pouvez déjà utiliser Mailto / Copier + « Marquer envoyé ».
            </div>
          )}

          {/* Tracking Resend en temps réel */}
          {(lead.emailSentAt || lead.emailTrackingStatus || (lead.emailEvents && lead.emailEvents.length > 0)) && (
            <div
              style={{
                background: ADMIN.surface,
                border: `1px solid ${ADMIN.border}`,
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 11, fontWeight: 700 }}>
                <span style={{ color: ADMIN.muted, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
                  Tracking Resend :
                </span>
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: lead.emailDeliveredAt ? '#DCFCE7' : '#F1F5F9',
                    color: lead.emailDeliveredAt ? '#15803D' : '#64748B',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCircle2 size={11} />
                  {lead.emailDeliveredAt
                    ? `Délivré (${lead.emailDeliveredAt.slice(0, 16).replace('T', ' ')})`
                    : 'En attente de livraison'}
                </span>

                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: (lead.emailOpenCount || 0) > 0 ? '#EDE9FE' : '#F1F5F9',
                    color: (lead.emailOpenCount || 0) > 0 ? '#6D28D9' : '#64748B',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Eye size={11} />
                  {(lead.emailOpenCount || 0) > 0
                    ? `Ouvert ×${lead.emailOpenCount}${lead.lastEmailOpenedAt ? ` · ${lead.lastEmailOpenedAt.slice(0, 16).replace('T', ' ')}` : ''}`
                    : 'Pas encore ouvert'}
                </span>

                {(lead.emailClickCount || 0) > 0 && (
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: '#DBEAFE',
                      color: '#1D4ED8',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <MousePointerClick size={11} />
                    Cliqué ×{lead.emailClickCount}
                  </span>
                )}

                {lead.emailBouncedAt && (
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: '#FEE2E2',
                      color: '#B91C1C',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <AlertTriangle size={11} />
                    Bounce{lead.emailBounceReason ? ` : ${lead.emailBounceReason}` : ''}
                  </span>
                )}
              </div>

              {lead.emailEvents && lead.emailEvents.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, borderTop: `1px solid ${ADMIN.border}`, paddingTop: 6 }}>
                  {lead.emailEvents.slice(0, 5).map((ev, idx) => (
                    <div key={idx} style={{ fontSize: 11, color: ADMIN.muted, display: 'flex', gap: 8 }}>
                      <span style={{ fontFamily: 'monospace', color: ADMIN.faint }}>
                        {ev.at.slice(0, 16).replace('T', ' ')}
                      </span>
                      <span style={{ fontWeight: 700, color: ADMIN.ink }}>{ev.type}</span>
                      {ev.detail && <span style={{ color: ADMIN.muted }}>— {ev.detail}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Suivi réponse email */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 10, borderTop: `1px solid ${ADMIN.border}`, flexWrap: 'wrap' }}>
            <label style={{ ...labelStyle, margin: 0 }}>Réponse reçue :</label>
            <div style={{ minWidth: 200 }}>
              <Select
                value={emailReply}
                onChange={(val) => handleReplyChange(val as EmailReplyType)}
                options={(Object.entries(EMAIL_REPLY_LABELS) as [EmailReplyType, string][]).map(([k, label]) => ({
                  value: k,
                  label,
                }))}
                style={{ padding: '8px 12px', fontSize: 12 }}
              />
            </div>
            {lead.emailSource && (
              <a
                href={lead.emailSource}
                target="_blank"
                rel="noreferrer"
                style={{ marginLeft: 'auto', fontSize: 11, color: ADMIN.muted, textDecoration: 'underline' }}
              >
                Source RGPD
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ─── ÉTAPE 2 : COLD CALL (J+N) ──────────────────────── */}
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${readyToCall ? ADMIN.primary : ADMIN.border}`,
          borderRadius: 16,
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ ...sectionTitle, marginBottom: 0, display: 'flex', alignItems: 'center', gap: 6, color: ADMIN.ink }}>
            <PhoneCall size={14} color={ADMIN.primary} /> Étape 2 — Appel de qualification (J+{settings.callDelayDays})
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: ADMIN.muted }}>
            Tentatives : {lead.callAttempts || 0}
            {lead.lastCallAt ? ` · Dernier : ${lead.lastCallAt.slice(0, 10)}` : ''}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={labelStyle}>
              Téléphone {lead.phoneType ? `(${lead.phoneType})` : ''}
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex: 05 61 54 64 48"
                style={inputStyle}
              />
              {phone.trim() && (
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  style={{
                    padding: '0 14px',
                    borderRadius: 10,
                    background: '#16A34A',
                    color: '#FFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 800,
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Phone size={14} /> Appeler
                </a>
              )}
            </div>
            {!phone.trim() && (
              <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                <a
                  href={`https://www.google.com/maps/search/${searchQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 11, color: ADMIN.primary, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}
                >
                  <Search size={11} /> Google Maps
                </a>
                <a
                  href={`https://www.pappers.fr/recherche?q=${searchQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 11, color: ADMIN.primary, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}
                >
                  <Search size={11} /> Pappers
                </a>
                <a
                  href={`https://www.pagesjaunes.fr/annuaire/chercherlespros?quoiqui=${encodeURIComponent(lead.company)}&ou=${encodeURIComponent(lead.city || '')}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 11, color: ADMIN.primary, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}
                >
                  <Search size={11} /> PagesJaunes
                </a>
              </div>
            )}
          </div>

          <div>
            <label style={labelStyle}>Date d&apos;appel / rappel prévue</label>
            <div style={{ position: 'relative' }}>
              <input
                type="date"
                value={callScheduledAt}
                onChange={(e) => setCallScheduledAt(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Statut appel</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(Object.entries(CALL_STATUS_LABELS) as [CallStatus, string][]).map(([statusKey, label]) => {
              const active = callStatus === statusKey;
              return (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => setCallStatus(statusKey)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: active ? `1.5px solid ${ADMIN.primary}` : `1px solid ${ADMIN.border}`,
                    background: active ? '#EDE9FE' : '#FFF',
                    color: active ? '#5B21B6' : ADMIN.muted,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Notes d&apos;appel (besoin, décideur, objections, date RDV...)</label>
          <textarea
            value={callNotes}
            onChange={(e) => setCallNotes(e.target.value)}
            rows={4}
            placeholder="Ex: A bien reçu l'email, intéressé par WhatsApp RDV atelier. Rappeler jeudi 14h ou RDV visio confirmé."
            style={{ ...inputStyle, fontFamily: 'inherit', lineHeight: 1.5, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={savingCall}
            onClick={() => handleSaveCall(true)}
            style={{
              ...primaryBtnStyle,
              width: 'auto',
              padding: '11px 18px',
              fontSize: 13,
            }}
          >
            <Calendar size={14} /> Enregistrer l&apos;appel (+1 tentative)
          </button>
          <button
            type="button"
            disabled={savingCall}
            onClick={() => handleSaveCall(false)}
            style={{
              padding: '11px 16px',
              borderRadius: 10,
              border: `1px solid ${ADMIN.border}`,
              background: '#FFF',
              color: ADMIN.ink,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Save size={14} /> Sauvegarder sans incrémenter
          </button>
        </div>
      </div>
    </div>
  );
}
