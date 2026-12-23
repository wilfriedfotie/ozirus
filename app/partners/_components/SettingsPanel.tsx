'use client';

import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Mail, Save, Settings, Terminal, Webhook, XCircle } from 'lucide-react';
import { ADMIN, inputStyle, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import type { LocalCliHarness, PartnerSettings } from '@/lib/partners/types';
import { normalizeReplyTo } from '@/lib/partners/emailTemplate';

interface Props {
  settings: PartnerSettings;
  isLocalhost?: boolean;
  emailStatus: {
    configured: boolean;
    provider: 'resend' | 'smtp' | 'none';
    from: string | null;
    webhookSecretConfigured?: boolean;
  };
  onSaveSettings: (next: PartnerSettings) => Promise<void>;
}

const HARNESS_OPTIONS: { id: LocalCliHarness; label: string; cmd: string; desc: string }[] = [
  { id: 'claude', label: 'Claude Code', cmd: 'claude -p', desc: 'Recherche web + structuration JSON/CSV' },
  { id: 'codex', label: 'Codex CLI', cmd: 'codex exec', desc: 'Exécution console OpenAI Codex' },
  { id: 'agy', label: 'Antigravity (AGY)', cmd: 'agy -p', desc: 'Agent Antigravity en mode auto' },
];

const VARIABLES = [
  '{Entreprise}',
  '{secteur}',
  '{ville}',
  '{cas_usage}',
  '{accroche}',
  '{offre}',
  '{source}',
  '{prenom_setter}',
  '{nom_setter}',
  '{email_reponse}',
];

export function SettingsPanel({ settings, isLocalhost = false, emailStatus, onSaveSettings }: Props) {
  const [delay, setDelay] = useState(settings.callDelayDays);
  const [senderName, setSenderName] = useState(settings.defaultSenderName);
  const [replyTo, setReplyTo] = useState(settings.defaultReplyTo);
  const [template, setTemplate] = useState(settings.emailTemplate);
  const [harness, setHarness] = useState<LocalCliHarness>(settings.localCliHarness || 'claude');
  const [installedTools, setInstalledTools] = useState<Record<LocalCliHarness, { installed: boolean }> | null>(null);
  const [saving, setSaving] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  useEffect(() => {
    if (!isLocalhost) return;
    fetch('/api/partners/local-source')
      .then((r) => r.json())
      .then((data) => {
        if (data?.available && data?.tools) setInstalledTools(data.tools);
      })
      .catch(() => {
        // ignore
      });
  }, [isLocalhost]);

  const webhookUrl =
    typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? `${window.location.origin}/api/partners/resend-webhook`
      : 'https://partners.ozirus.agency/api/partners/resend-webhook';

  const copyWebhookUrl = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 1800);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setDelay(settings.callDelayDays);
    setSenderName(settings.defaultSenderName);
    setReplyTo(settings.defaultReplyTo);
    setTemplate(settings.emailTemplate);
    setHarness(settings.localCliHarness || 'claude');
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        callDelayDays: Math.max(0, Math.min(30, Number(delay) || 3)),
        defaultSenderName: senderName.trim() || 'Ozirus Agency',
        defaultReplyTo: normalizeReplyTo(replyTo),
        emailTemplate: template,
        localCliHarness: harness,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 880 }}>
      {/* Statut envoi email */}
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${emailStatus.configured ? '#BBF7D0' : '#FDE68A'}`,
          borderRadius: 16,
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          {emailStatus.configured ? (
            <CheckCircle2 size={18} color="#16A34A" />
          ) : (
            <XCircle size={18} color="#D97706" />
          )}
          <div style={{ fontSize: 14, fontWeight: 800, color: ADMIN.ink }}>
            {emailStatus.configured
              ? `Envoi automatique actif via ${emailStatus.provider.toUpperCase()} (${emailStatus.from})`
              : 'Envoi automatique d\'emails non configuré'}
          </div>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: ADMIN.muted, lineHeight: 1.6 }}>
          Pour activer l&apos;envoi direct depuis l&apos;application, ajoutez dans <code>.env.local</code> et sur Vercel :
        </p>
        <pre
          style={{
            marginTop: 10,
            padding: 12,
            borderRadius: 10,
            background: '#0F172A',
            color: '#E2E8F0',
            fontSize: 11,
            overflowX: 'auto',
          }}
        >{`# Resend (envoi + tracking ouvertures/clics/bounces)
RESEND_API_KEY=re_xxxxxxxxxxxxx
PARTNERS_EMAIL_FROM="Ozirus Agency <contact@ozirus.agency>"
RESEND_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx`}</pre>

        {/* Configuration Webhook Resend */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: `1px solid ${ADMIN.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: ADMIN.ink }}>
              <Webhook size={14} color={ADMIN.primary} /> Webhook Resend (pour voir Ouverts, Cliqués, Délivrés, Bounces)
            </div>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: 999,
                background: emailStatus.webhookSecretConfigured ? '#DCFCE7' : '#FEF3C7',
                color: emailStatus.webhookSecretConfigured ? '#15803D' : '#92400E',
              }}
            >
              {emailStatus.webhookSecretConfigured ? 'Signature sécurisée active' : 'RESEND_WEBHOOK_SECRET non défini'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="text" readOnly value={webhookUrl} style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }} />
            <button
              type="button"
              onClick={copyWebhookUrl}
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                border: `1px solid ${ADMIN.border}`,
                background: ADMIN.surface,
                color: ADMIN.ink,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                whiteSpace: 'nowrap',
              }}
            >
              {copiedWebhook ? <Check size={14} color="#16A34A" /> : <Copy size={14} />}
              {copiedWebhook ? 'Copié' : 'Copier URL'}
            </button>
          </div>
          <div style={{ fontSize: 11, color: ADMIN.muted, lineHeight: 1.5 }}>
            Dans Resend → <strong>Webhooks → Add Webhook</strong> : colle cette URL, coche{' '}
            <code>email.sent</code>, <code>email.delivered</code>, <code>email.opened</code>, <code>email.clicked</code>,{' '}
            <code>email.bounced</code>, <code>email.complained</code>, puis copie le <em>Signing Secret</em> (<code>whsec_...</code>) dans <code>RESEND_WEBHOOK_SECRET</code>.
            Pense aussi à activer <strong>Open Tracking</strong> et <strong>Click Tracking</strong> sur ton domaine dans Resend → Domains.
          </div>
        </div>
      </div>

      {/* Harness IA Local (localhost uniquement) */}
      {isLocalhost && (
        <div
          style={{
            background: '#FFF',
            border: `1px solid ${ADMIN.border}`,
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 0 }}>
              <Terminal size={13} color={ADMIN.primary} /> Harness IA utilisé en local (Sourcing, Analyse &amp; Enrichissement)
            </div>
            <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 999, background: '#FEF3C7', color: '#92400E' }}>
              LOCALHOST ONLY
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: ADMIN.muted }}>
            Choisis une fois le CLI qui exécute toutes les actions IA (sourcing d&apos;entreprises, analyse commerciale + idées d&apos;emails, enrichissement Tél &amp; CEO).
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
            {HARNESS_OPTIONS.map((opt) => {
              const info = installedTools?.[opt.id];
              const installed = info ? info.installed : true;
              const active = harness === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!installed}
                  onClick={async () => {
                    setHarness(opt.id);
                    await onSaveSettings({
                      ...settings,
                      callDelayDays: Math.max(0, Math.min(30, Number(delay) || 3)),
                      defaultSenderName: senderName.trim() || 'Ozirus Agency',
                      defaultReplyTo: normalizeReplyTo(replyTo),
                      emailTemplate: template,
                      localCliHarness: opt.id,
                    });
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: active ? `2px solid ${ADMIN.primary}` : `1px solid ${ADMIN.border}`,
                    background: active ? '#F5F3FF' : installed ? '#FFF' : '#F8FAFC',
                    opacity: installed ? 1 : 0.55,
                    cursor: installed ? 'pointer' : 'not-allowed',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: ADMIN.ink }}>{opt.label}</span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: active ? ADMIN.primary : installed ? '#DCFCE7' : '#FEE2E2',
                        color: active ? '#FFF' : installed ? '#15803D' : '#B91C1C',
                      }}
                    >
                      {active ? 'Actif' : installed ? 'Installé' : 'Absent'}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: ADMIN.muted, marginTop: 4 }}>
                    <code>{opt.cmd}</code> · {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Formulaire réglages workflow */}
      <form
        onSubmit={handleSave}
        style={{
          background: '#FFF',
          border: `1px solid ${ADMIN.border}`,
          borderRadius: 16,
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 0 }}>
          <Settings size={13} /> Cadence Email → Appel &amp; Modèle d&apos;email
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div>
            <label style={labelStyle}>Délai avant passage en « À appeler » (jours)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={delay}
              onChange={(e) => setDelay(Number(e.target.value))}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Nom d&apos;expéditeur par défaut</label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Email de réponse par défaut (Reply-To)</label>
            <input
              type="email"
              value={replyTo}
              onChange={(e) => setReplyTo(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>
            <Mail size={12} style={{ display: 'inline', marginRight: 5 }} />
            Modèle d&apos;email personnalisé
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            {VARIABLES.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTemplate((t) => `${t} ${v}`)}
                style={{
                  fontSize: 11,
                  fontFamily: 'monospace',
                  padding: '3px 8px',
                  borderRadius: 6,
                  border: `1px solid ${ADMIN.border}`,
                  background: ADMIN.surface,
                  color: ADMIN.primary,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <textarea
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            rows={13}
            style={{ ...inputStyle, fontFamily: 'inherit', lineHeight: 1.55 }}
          />
        </div>

        <div>
          <button type="submit" disabled={saving} style={{ ...primaryBtnStyle, width: 'auto', padding: '12px 22px' }}>
            <Save size={15} /> {saving ? 'Sauvegarde...' : 'Enregistrer les réglages'}
          </button>
        </div>
      </form>
    </div>
  );
}
