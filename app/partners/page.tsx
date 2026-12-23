'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Ban,
  CalendarCheck,
  CheckSquare,
  Clock,
  Download,
  Eye,
  Filter,
  LogOut,
  Mail,
  MousePointerClick,
  PhoneCall,
  RefreshCw,
  Search,
  Send,
  Settings,
  Square,
  Terminal,
  UserCheck,
  Users,
} from 'lucide-react';
import { inputStyle, labelStyle, primaryBtnStyle, segmented, tabBtn } from '@/lib/adminUi';
import { C, DISPLAY, SANS, card, chip, ghostBtn } from './_components/theme';
import { Select } from '@/components/forms/Select';
import { computeScheduledCallDate, daysUntilCall, isReadyToCall } from '@/lib/partners/dedupe';
import { DEFAULT_PARTNER_SETTINGS, normalizeReplyTo, renderLeadEmail } from '@/lib/partners/emailTemplate';
import { exportLeadsToXlsx } from '@/lib/partners/excel';
import { partnersService } from '@/lib/partners/service';
import {
  EMAIL_STATUS_LABELS,
  type ImportAnalysis,
  type PartnerBatch,
  type PartnerLead,
  type PartnerSetter,
  type PartnerSettings,
} from '@/lib/partners/types';
import { LeadDetailPanel } from './_components/LeadDetailPanel';
import { LocalEnrichPanel } from './_components/LocalEnrichPanel';
import { LocalSourcingPanel } from './_components/LocalSourcingPanel';
import { SettersManager } from './_components/SettersManager';
import { SettingsPanel } from './_components/SettingsPanel';

// Connexion vérifiée côté serveur (app/api/partners/auth, cookie httpOnly signé) : aucune clé ni
// liste d'accès dans ce fichier, et rien n'est chargé avant que la session soit confirmée.
type AuthResponse = { role: 'admin' | 'setter' | null; setterId: string | null; error?: string };
const authCall = async (method: 'GET' | 'POST' | 'DELETE', body?: object): Promise<AuthResponse & { ok: boolean }> => {
  const res = await fetch('/api/partners/auth', {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as AuthResponse;
  return { ...data, ok: res.ok };
};

type AdminTab = 'leads' | 'source' | 'setters' | 'settings';
type SetterQueue = 'call_now' | 'to_email' | 'waiting' | 'done';

export default function PartnersPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, fontFamily: SANS, color: C.muted }}>Chargement…</div>}>
      <PartnersWorkspace />
    </Suspense>
  );
}

function PartnersWorkspace() {
  const searchParams = useSearchParams();

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<'admin' | 'setter' | null>(null);
  const [activeSetterId, setActiveSetterId] = useState<string>('');
  const [impersonateSetterId, setImpersonateSetterId] = useState<string>('');

  // Login form
  const [loginMode, setLoginMode] = useState<'setter' | 'admin'>('setter');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Data
  const [leads, setLeads] = useState<PartnerLead[]>([]);
  const [setters, setSetters] = useState<PartnerSetter[]>([]);
  const [batches, setBatches] = useState<PartnerBatch[]>([]);
  const [settings, setSettings] = useState<PartnerSettings>(DEFAULT_PARTNER_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    provider: 'resend' | 'smtp' | 'none';
    from: string | null;
    webhookSecretConfigured?: boolean;
  }>({ configured: false, provider: 'none', from: null, webhookSecretConfigured: false });

  // UI state
  const [adminTab, setAdminTab] = useState<AdminTab>('leads');
  const [localSubTab, setLocalSubTab] = useState<'source' | 'enrich'>('source');
  const [isLocalhost, setIsLocalhost] = useState(false);

  useEffect(() => {
    const h = window.location.hostname;
    setIsLocalhost(h === 'localhost' || h === '127.0.0.1' || h === '::1');
  }, []);
  const [setterQueue, setSetterQueue] = useState<SetterQueue>('call_now');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());

  // Filters
  const [search, setSearch] = useState('');
  const [filterBatch, setFilterBatch] = useState('all');
  const [filterSetter, setFilterSetter] = useState('all');
  const [filterSector, setFilterSector] = useState('all');
  const [filterStage, setFilterStage] = useState('all');
  const [filterPhone, setFilterPhone] = useState<'all' | 'has_phone' | 'no_phone'>('all');
  const [filterWebsite, setFilterWebsite] = useState<'all' | 'has_website' | 'no_website'>('all');

  // Bulk actions
  const [bulkSetterId, setBulkSetterId] = useState('');
  const [bulkSending, setBulkSending] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ kind: 'success' | 'error' | 'info'; message: string } | null>(null);
  const showToast = useCallback((kind: 'success' | 'error' | 'info', message: string) => {
    setToast({ kind, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [l, s, b, st, emailRes] = await Promise.all([
        partnersService.listLeads(),
        partnersService.listSetters(),
        partnersService.listBatches(),
        partnersService.getSettings(),
        fetch('/api/partners/send-email')
          .then((r) => r.json())
          .catch(() => ({ configured: false, provider: 'none', from: null })),
      ]);
      setLeads(l);
      setSetters(s);
      setBatches(b);
      setSettings(st);
      setEmailStatus(emailRes);
      return { setters: s };
    } catch (err) {
      console.error(err);
      showToast(
        'error',
        'Impossible de charger les données Firestore. Vérifiez que firestore.rules est déployé.'
      );
      return { setters: [] as PartnerSetter[] };
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Session (serveur) puis chargement des données
  const startSession = useCallback(async (r: AuthResponse) => {
    if (!r.role) return false;
    setRole(r.role);
    setActiveSetterId(r.setterId ?? '');
    await loadAll();
    return true;
  }, [loadAll]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const urlSetterEmail = searchParams.get('setter')?.trim().toLowerCase();
      const urlPin = searchParams.get('pin')?.trim();
      let r = await authCall('GET');
      if (!r.role && urlSetterEmail && urlPin) r = await authCall('POST', { mode: 'setter', email: urlSetterEmail, pin: urlPin });
      if (!mounted) return;
      // les identifiants ne restent pas dans l'adresse (historique, partage d'écran)
      if (urlPin || searchParams.get('key')) window.history.replaceState(null, '', window.location.pathname);
      await startSession(r);
      if (mounted) setAuthReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, [searchParams, startSession]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const r = loginMode === 'admin'
      ? await authCall('POST', { mode: 'admin', key: loginPin.trim() })
      : await authCall('POST', { mode: 'setter', email: loginEmail.trim().toLowerCase(), pin: loginPin.trim() });
    if (!r.ok || !r.role) {
      setLoginError(r.error || 'Connexion impossible.');
      return;
    }
    setLoginPin('');
    await startSession(r);
  };

  const handleLogout = async () => {
    await authCall('DELETE');
    setRole(null);
    setActiveSetterId('');
    setImpersonateSetterId('');
    setSelectedLeadId(null);
  };

  const effectiveRole: 'admin' | 'setter' =
    role === 'admin' && impersonateSetterId ? 'setter' : role === 'admin' ? 'admin' : 'setter';
  const effectiveSetterId = role === 'admin' && impersonateSetterId ? impersonateSetterId : activeSetterId;
  const currentSetter = useMemo(
    () => setters.find((s) => s.id === effectiveSetterId) || null,
    [setters, effectiveSetterId]
  );

  // Secteurs uniques pour filtre
  const sectors = useMemo(() => {
    const set = new Set<string>();
    for (const l of leads) if (l.sector) set.add(l.sector);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  // KPIs globaux (admin)
  const kpis = useMemo(() => {
    let toSend = 0;
    let sent = 0;
    let opened = 0;
    let clicked = 0;
    let bounced = 0;
    let callNow = 0;
    let meetings = 0;
    let stops = 0;
    for (const l of leads) {
      if (l.stopReceived || l.emailStatus === 'stop' || l.callStatus === 'stop') {
        stops++;
        continue;
      }
      if (l.emailStatus === 'to_send') toSend++;
      if (l.emailStatus === 'sent' || l.emailStatus === 'replied') sent++;
      if ((l.emailOpenCount || 0) > 0 || l.emailTrackingStatus === 'opened' || l.emailTrackingStatus === 'clicked') opened++;
      if ((l.emailClickCount || 0) > 0 || l.emailTrackingStatus === 'clicked') clicked++;
      if (l.emailStatus === 'bounced' || l.emailTrackingStatus === 'bounced') bounced++;
      if (isReadyToCall(l)) callNow++;
      if (l.callStatus === 'meeting_booked') meetings++;
    }
    const openRate = sent > 0 ? Math.round((opened / sent) * 100) : 0;
    return { total: leads.length, toSend, sent, opened, openRate, clicked, bounced, callNow, meetings, stops };
  }, [leads]);

  // Leads filtrés pour le setter
  const setterLeads = useMemo(
    () => leads.filter((l) => l.assignedSetterId === effectiveSetterId),
    [leads, effectiveSetterId]
  );

  const setterQueues = useMemo(() => {
    const callNow: PartnerLead[] = [];
    const toEmail: PartnerLead[] = [];
    const waiting: PartnerLead[] = [];
    const done: PartnerLead[] = [];

    for (const l of setterLeads) {
      const isTerminal =
        l.stopReceived ||
        l.emailStatus === 'stop' ||
        l.callStatus === 'stop' ||
        l.callStatus === 'meeting_booked' ||
        l.callStatus === 'not_interested' ||
        l.emailReply === 'not_interested';

      if (isTerminal) {
        done.push(l);
      } else if (isReadyToCall(l)) {
        callNow.push(l);
      } else if (l.emailStatus === 'to_send') {
        toEmail.push(l);
      } else {
        waiting.push(l);
      }
    }

    // Trier callNow : réponses positives d'abord, puis emails cliqués/ouverts (leads chauds), puis plus anciens
    callNow.sort((a, b) => {
      const aPos = a.emailReply === 'positive' || a.emailReply === 'question' ? 0 : 1;
      const bPos = b.emailReply === 'positive' || b.emailReply === 'question' ? 0 : 1;
      if (aPos !== bPos) return aPos - bPos;
      const aEng = (a.emailClickCount || 0) > 0 ? 0 : (a.emailOpenCount || 0) > 0 ? 1 : 2;
      const bEng = (b.emailClickCount || 0) > 0 ? 0 : (b.emailOpenCount || 0) > 0 ? 1 : 2;
      if (aEng !== bEng) return aEng - bEng;
      return (a.callScheduledAt || '').localeCompare(b.callScheduledAt || '');
    });

    waiting.sort((a, b) => (a.callScheduledAt || '').localeCompare(b.callScheduledAt || ''));

    return { call_now: callNow, to_email: toEmail, waiting, done };
  }, [setterLeads]);

  // Liste affichée dans le panneau gauche (Admin ou Setter)
  const visibleLeads = useMemo(() => {
    const base = effectiveRole === 'setter' ? setterQueues[setterQueue] : leads;
    const q = search.trim().toLowerCase();

    return base.filter((l) => {
      if (q) {
        const hay = `${l.company} ${l.email} ${l.city} ${l.sector} ${l.phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterSector !== 'all' && l.sector !== filterSector) return false;
      if (filterPhone === 'has_phone' && !l.phone) return false;
      if (filterPhone === 'no_phone' && l.phone) return false;
      const hasWebsite = Boolean(
        l.website && l.website.trim() && l.website.trim().toLowerCase() !== 'n.c.' && l.website.trim() !== '-'
      );
      if (filterWebsite === 'has_website' && !hasWebsite) return false;
      if (filterWebsite === 'no_website' && hasWebsite) return false;

      if (effectiveRole === 'admin') {
        if (filterBatch !== 'all' && (l.batchId || '') !== filterBatch) return false;
        if (filterSetter === 'unassigned' && l.assignedSetterId) return false;
        if (filterSetter !== 'all' && filterSetter !== 'unassigned' && l.assignedSetterId !== filterSetter) {
          return false;
        }
        if (filterStage === 'to_send' && (l.emailStatus !== 'to_send' || l.stopReceived)) return false;
        if (filterStage === 'opened' && !((l.emailOpenCount || 0) > 0 || l.emailTrackingStatus === 'opened' || l.emailTrackingStatus === 'clicked')) return false;
        if (filterStage === 'clicked' && !((l.emailClickCount || 0) > 0 || l.emailTrackingStatus === 'clicked')) return false;
        if (filterStage === 'bounced' && l.emailStatus !== 'bounced' && l.emailTrackingStatus !== 'bounced') return false;
        if (filterStage === 'call_now' && !isReadyToCall(l)) return false;
        if (filterStage === 'meeting' && l.callStatus !== 'meeting_booked') return false;
        if (filterStage === 'stop' && !l.stopReceived) return false;
      }

      return true;
    });
  }, [
    effectiveRole,
    setterQueues,
    setterQueue,
    leads,
    search,
    filterSector,
    filterPhone,
    filterWebsite,
    filterBatch,
    filterSetter,
    filterStage,
  ]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || visibleLeads[0] || null,
    [leads, selectedLeadId, visibleLeads]
  );

  // Handlers CRUD
  const handleUpdateLead = async (id: string, patch: Partial<PartnerLead>) => {
    await partnersService.updateLead(id, patch);
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch, updatedAt: new Date().toISOString() } : l))
    );
  };

  const handleDeleteLead = async (id: string) => {
    await partnersService.deleteLead(id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (selectedLeadId === id) setSelectedLeadId(null);
    showToast('info', 'Contact supprimé.');
  };

  const handleImportComplete = async (payload: {
    batchName: string;
    fileName: string;
    analysis: ImportAnalysis;
    assignMode: 'unassigned' | 'single' | 'round_robin';
    singleSetterId: string;
  }) => {
    const batch = await partnersService.createBatch({
      name: payload.batchName,
      fileName: payload.fileName,
      totalRowsInFile: payload.analysis.stats.totalValidRows,
      importedCount: payload.analysis.stats.newCount,
      skippedCount: payload.analysis.duplicates.length,
      stopBlockedCount: payload.analysis.stats.stopCount,
      assignedSetterId: payload.assignMode === 'single' ? payload.singleSetterId : '',
    });

    const activeSetters = setters.filter((s) => s.active);
    const preparedLeads = payload.analysis.newLeads.map((lead, idx) => {
      let assignedSetterId = '';
      if (payload.assignMode === 'single') assignedSetterId = payload.singleSetterId;
      else if (payload.assignMode === 'round_robin' && activeSetters.length > 0) {
        assignedSetterId = activeSetters[idx % activeSetters.length].id;
      }
      return { ...lead, assignedSetterId };
    });

    const created = await partnersService.batchCreateLeads(preparedLeads, {
      batchId: batch.id,
      batchName: batch.name,
    });

    setBatches((prev) => [batch, ...prev]);
    setLeads((prev) => [...created, ...prev]);
    setAdminTab('leads');
    setFilterBatch(batch.id);
    showToast(
      'success',
      `Lot « ${batch.name} » importé : ${created.length} nouveaux contacts (${payload.analysis.duplicates.length} doublons épurés).`
    );
  };

  // Sélection multiple
  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    const allSelected = visibleLeads.length > 0 && visibleLeads.every((l) => checkedIds.has(l.id));
    if (allSelected) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(visibleLeads.map((l) => l.id)));
    }
  };

  const handleBulkAssign = async () => {
    const ids = Array.from(checkedIds);
    if (ids.length === 0) return;
    if (bulkSetterId === '__round_robin__') {
      const activeIds = setters.filter((s) => s.active).map((s) => s.id);
      if (activeIds.length === 0) {
        showToast('error', 'Aucun setter actif pour répartir.');
        return;
      }
      await partnersService.distributeLeadsRoundRobin(ids, activeIds);
      const now = new Date().toISOString();
      const map = new Map<string, string>();
      ids.forEach((id, idx) => map.set(id, activeIds[idx % activeIds.length]));
      setLeads((prev) =>
        prev.map((l) => (map.has(l.id) ? { ...l, assignedSetterId: map.get(l.id), assignedAt: now } : l))
      );
      setCheckedIds(new Set());
      showToast('success', `${ids.length} contacts répartis équitablement entre ${activeIds.length} setters.`);
      return;
    }

    await partnersService.assignLeads(ids, bulkSetterId);
    const now = new Date().toISOString();
    setLeads((prev) =>
      prev.map((l) => (checkedIds.has(l.id) ? { ...l, assignedSetterId: bulkSetterId, assignedAt: bulkSetterId ? now : '' } : l))
    );
    setCheckedIds(new Set());
    showToast(
      'success',
      bulkSetterId
        ? `${ids.length} contacts attribués.`
        : `${ids.length} contacts remis dans le pool non attribué.`
    );
  };

  const handleBulkSendEmails = async () => {
    const targets = leads.filter(
      (l) => checkedIds.has(l.id) && !l.stopReceived && l.email && l.emailStatus === 'to_send'
    );
    if (targets.length === 0) {
      showToast('info', 'Aucun contact sélectionné n\'est en statut « À envoyer » avec un email valide.');
      return;
    }
    if (!emailStatus.configured) {
      showToast('error', 'Envoi automatique non configuré côté serveur (voir Réglages).');
      return;
    }

    setBulkSending(true);
    let sentCount = 0;
    let failCount = 0;

    for (const lead of targets) {
      const setter = setters.find((s) => s.id === lead.assignedSetterId) || currentSetter || null;
      const { subject, body } = renderLeadEmail(lead, settings, setter);
      try {
        const res = await fetch('/api/partners/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadId: lead.id,
            to: lead.email,
            subject,
            text: body,
            replyTo: setter?.email || normalizeReplyTo(settings.defaultReplyTo),
            senderName: setter?.name || settings.defaultSenderName,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          failCount++;
          continue;
        }
        const now = new Date().toISOString();
        const scheduled = computeScheduledCallDate(now, settings.callDelayDays);
        await handleUpdateLead(lead.id, {
          emailStatus: 'sent',
          emailSentAt: now,
          callScheduledAt: scheduled,
          lastResendMessageId: data?.messageId || lead.lastResendMessageId,
          emailTrackingStatus: 'sent',
        });
        sentCount++;
        // Petite pause pour la délivrabilité
        await new Promise((r) => setTimeout(r, 350));
      } catch {
        failCount++;
      }
    }

    setBulkSending(false);
    setCheckedIds(new Set());
    showToast(
      failCount === 0 ? 'success' : 'info',
      `Envoi en lot terminé : ${sentCount} envoyé(s)${failCount > 0 ? `, ${failCount} échec(s)` : ''}. Appels planifiés à J+${settings.callDelayDays}.`
    );
  };

  const setterMap = useMemo(() => new Map(setters.map((s) => [s.id, s])), [setters]);

  // ─── CHARGEMENT ──────────────────────────────────────────────
  if (!authReady) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: C.panel, color: C.muted, fontFamily: SANS, fontSize: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <RefreshCw size={15} className="animate-spin" /> Chargement de l&apos;espace Partners…
        </div>
      </div>
    );
  }

  // ─── ÉCRAN DE CONNEXION ──────────────────────────────────────
  if (!role) {
    return (
      <div style={{ minHeight: '100vh', background: C.panel, display: 'grid', placeItems: 'center', padding: 20, fontFamily: SANS, color: C.ink }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <Brand />
          <div style={{ ...card, borderRadius: 20, padding: 28, marginTop: 22, boxShadow: '0 24px 60px -30px rgba(24,24,27,0.25)' }}>
            <h1 style={{ fontFamily: DISPLAY, fontSize: 26, fontWeight: 600, letterSpacing: '-0.01em', margin: 0, lineHeight: 1.15 }}>
              Connexion à votre espace
            </h1>
            <p style={{ fontSize: 13, color: C.muted, margin: '6px 0 20px' }}>Qualification de leads : email, puis appel.</p>

            <div style={{ ...segmented, marginBottom: 20 }}>
              {(
                [
                  ['setter', 'Setter'],
                  ['admin', 'Admin Ozirus'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setLoginMode(mode);
                    setLoginError('');
                  }}
                  style={{
                    ...tabBtn,
                    flex: 1,
                    fontFamily: 'inherit',
                    background: loginMode === mode ? '#FFF' : 'transparent',
                    color: loginMode === mode ? C.ink : C.muted,
                    boxShadow: loginMode === mode ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {loginMode === 'setter' && (
                <div>
                  <label style={labelStyle}>Email</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="prenom@ozirus.agency"
                    style={{ ...inputStyle, fontFamily: 'inherit' }}
                    required
                  />
                </div>
              )}

              <div>
                <label style={labelStyle}>{loginMode === 'setter' ? 'Code PIN' : 'Clé admin'}</label>
                <input
                  type="password"
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  placeholder={loginMode === 'setter' ? '••••••' : 'Clé admin'}
                  style={{ ...inputStyle, fontFamily: 'inherit' }}
                  required
                />
              </div>

              {loginMode === 'admin' && (
                <a href="/login?callbackUrl=/partners" style={{ fontSize: 12.5, color: C.muted, textAlign: 'center' }}>
                  ou se connecter avec le compte Google Ozirus
                </a>
              )}

              {loginError && (
                <div style={{ fontSize: 12, color: C.red, background: '#FEF2F2', padding: '9px 12px', borderRadius: 10 }}>
                  {loginError}
                </div>
              )}

              <button type="submit" style={{ ...primaryBtnStyle, fontFamily: 'inherit', marginTop: 4 }}>
                Se connecter
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ─── WORKSPACE PRINCIPAL ─────────────────────────────────────
  const isAdminView = effectiveRole === 'admin';
  const showLeads = !isAdminView || adminTab === 'leads';
  const userName = role === 'admin' ? 'Admin Ozirus' : currentSetter?.name || 'Setter';

  const adminNav: NavSection[] = [
    { group: null, items: [{ key: 'leads', label: 'Contacts & lots', icon: Users, color: C.blue, badge: kpis.callNow || null }] },
    ...(isLocalhost
      ? [{ group: 'Acquisition', items: [{ key: 'source', label: 'IA Console (local)', icon: Terminal, color: '#8B5CF6' }] }]
      : []),
    {
      group: 'Équipe',
      items: [
        { key: 'setters', label: 'Setters', icon: UserCheck, color: '#F97316', count: setters.length },
        { key: 'settings', label: 'Réglages', icon: Settings, color: '#64748B' },
      ],
    },
  ];

  const queueMeta: Record<SetterQueue, { label: string; icon: typeof Users; color: string }> = {
    call_now: { label: 'À appeler maintenant', icon: PhoneCall, color: C.violet },
    to_email: { label: 'Emails à envoyer', icon: Mail, color: C.blue },
    waiting: { label: `En attente (J+${settings.callDelayDays})`, icon: Clock, color: C.amber },
    done: { label: 'Traités · RDV · STOP', icon: CalendarCheck, color: C.green },
  };

  const setterNav: NavSection[] = [
    {
      group: 'Ma file de travail',
      items: (Object.keys(queueMeta) as SetterQueue[]).map((k) => ({
        key: k,
        label: queueMeta[k].label,
        icon: queueMeta[k].icon,
        color: queueMeta[k].color,
        badge: k === 'call_now' ? setterQueues[k].length || null : null,
        count: k === 'call_now' ? undefined : setterQueues[k].length,
      })),
    },
  ];

  const activeNavKey = isAdminView ? adminTab : setterQueue;
  const onNav = (key: string) => {
    if (isAdminView) {
      setAdminTab(key as AdminTab);
    } else {
      setSetterQueue(key as SetterQueue);
      setCheckedIds(new Set());
      setSelectedLeadId(null);
    }
  };

  const PAGE_TITLES: Record<AdminTab, [string, string]> = {
    leads: ['Contacts & lots', `Email, puis appel à J+${settings.callDelayDays} · anti-doublons actif`],
    source: ['IA Console', 'Sourcing et enrichissement en local'],
    setters: ['Setters', 'Comptes, accès et performances de l’équipe'],
    settings: ['Réglages', 'Modèle d’email, délai d’appel et envoi'],
  };
  const [pageTitle, pageSub] = isAdminView
    ? PAGE_TITLES[adminTab]
    : [queueMeta[setterQueue].label, `${visibleLeads.length} contact${visibleLeads.length > 1 ? 's' : ''} dans cette file`];

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  const kpiItems = [
    { label: 'Base totale', value: kpis.total, color: C.ink, stage: 'all' },
    { label: 'À envoyer', value: kpis.toSend, color: C.blue, stage: 'to_send' },
    { label: 'Ouverts', value: kpis.opened, color: '#8B5CF6', stage: 'opened', note: `${kpis.openRate} %` },
    { label: 'Cliqués', value: kpis.clicked, color: '#0891B2', stage: 'clicked' },
    { label: 'À appeler', value: kpis.callNow, color: C.violet, stage: 'call_now' },
    { label: 'RDV pris', value: kpis.meetings, color: C.green, stage: 'meeting' },
    { label: 'Bounces', value: kpis.bounced, color: '#EA580C', stage: 'bounced' },
    { label: 'STOP', value: kpis.stops, color: C.red, stage: 'stop' },
  ];

  const allChecked = visibleLeads.length > 0 && visibleLeads.every((l) => checkedIds.has(l.id));
  const smallSelect = { padding: '7px 10px', fontSize: 11.5 };

  return (
    <div style={{ height: '100vh', display: 'flex', background: C.panel, color: C.ink, fontFamily: SANS, overflow: 'hidden' }}>
      {/* Toast non bloquant */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 9999,
            padding: '12px 16px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 500,
            color: '#FFF',
            background: C.ink,
            boxShadow: '0 18px 40px -12px rgba(24,24,27,0.45)',
            maxWidth: 420,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 9,
              flexShrink: 0,
              background: toast.kind === 'error' ? '#F87171' : toast.kind === 'success' ? '#4ADE80' : C.violet,
            }}
          />
          {toast.message}
        </div>
      )}

      {/* ─── BARRE LATÉRALE ─────────────────────────────────── */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          background: '#FFF',
          borderRight: `1px solid ${C.line}`,
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 12px 12px',
          gap: 2,
          overflowY: 'auto',
        }}
      >
        <div style={{ padding: '0 6px', marginBottom: 14 }}>
          <Brand small />
        </div>

        {/* Espace actif */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 12, background: C.raised, marginBottom: 6 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 9,
              background: role === 'admin' ? C.tint : '#DCFCE7',
              color: role === 'admin' ? C.violet : '#15803D',
              display: 'grid',
              placeItems: 'center',
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {userName.charAt(0).toUpperCase()}
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userName}</div>
            <div style={{ fontSize: 11, color: C.muted }}>{role === 'admin' ? 'Administrateur' : 'Setter'}</div>
          </div>
        </div>

        {role === 'admin' && setters.length > 0 && (
          <div style={{ marginBottom: 6 }}>
            <Select
              value={impersonateSetterId}
              onChange={(val) => {
                setImpersonateSetterId(val);
                setSelectedLeadId(null);
                setCheckedIds(new Set());
              }}
              options={[
                { value: '', label: 'Vue admin' },
                ...setters.map((s) => ({ value: s.id, label: `Vue de ${s.name}` })),
              ]}
              style={smallSelect}
            />
          </div>
        )}

        {(isAdminView ? adminNav : setterNav).map((sec) => (
          <div key={sec.group ?? 'home'}>
            {sec.group && <div style={{ padding: '12px 10px 4px', fontSize: 11, fontWeight: 600, color: C.faint }}>{sec.group}</div>}
            {sec.items.map((item) => {
              const on = item.key === activeNavKey;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNav(item.key)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '6px 8px',
                    marginTop: 1,
                    borderRadius: 9,
                    border: 'none',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    fontWeight: on ? 600 : 500,
                    color: on ? C.ink : C.body,
                    background: on ? C.tint : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ width: 26, height: 26, borderRadius: 8, background: item.color + '1A', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={14} color={item.color} />
                  </span>
                  <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                  {item.badge ? (
                    <span style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 99, background: C.violet, color: '#FFF', fontSize: 11, fontWeight: 700, display: 'grid', placeItems: 'center' }}>
                      {item.badge}
                    </span>
                  ) : item.count !== undefined ? (
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: C.faint }}>{item.count}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', fontSize: 11.5, color: C.muted }}>
            <span style={{ width: 7, height: 7, borderRadius: 9, background: emailStatus.configured ? C.green : C.amber, flexShrink: 0 }} />
            {emailStatus.configured
              ? `Envoi actif · ${emailStatus.provider === 'resend' ? 'Resend' : 'SMTP'}`
              : 'Envoi d’email non configuré'}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" onClick={() => loadAll()} title="Rafraîchir" style={{ ...ghostBtn, flex: 1, justifyContent: 'center', color: C.muted }}>
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Rafraîchir
            </button>
            <button type="button" onClick={handleLogout} title="Se déconnecter" style={{ ...ghostBtn, color: C.muted, padding: '0 10px' }}>
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* ─── CONTENU ─────────────────────────────────────────── */}
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{ padding: '26px 28px 0', display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, color: C.muted, fontWeight: 500, textTransform: 'capitalize' }}>{today}</div>
            <h1 style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.1, margin: '2px 0 0' }}>
              {pageTitle}
            </h1>
            <div style={{ fontSize: 12.5, color: C.muted, marginTop: 6 }}>{pageSub}</div>
          </div>

          {showLeads && isAdminView && (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              {isLocalhost && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSubTab('enrich');
                    setAdminTab('source');
                  }}
                  style={ghostBtn}
                >
                  <Terminal size={14} color={C.violet} /> Enrichir tél. &amp; CEO
                </button>
              )}
              <button type="button" onClick={() => exportLeadsToXlsx(visibleLeads, setters)} style={{ ...ghostBtn, background: C.violet, borderColor: C.violet, color: '#FFF' }}>
                <Download size={14} /> Exporter ({visibleLeads.length})
              </button>
            </div>
          )}
        </header>

        {!showLeads ? (
          /* ─── CONSOLE / SETTERS / RÉGLAGES ─────────── */
          <div style={{ flex: 1, overflowY: 'auto', padding: '22px 28px 32px' }}>
            <div style={{ maxWidth: 1200 }}>
              {adminTab === 'source' && isLocalhost && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div style={{ ...segmented, alignSelf: 'flex-start' }}>
                    {(
                      [
                        ['source', 'Sourcer de nouvelles entreprises'],
                        ['enrich', 'Enrichir tél. & CEO (IA)'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setLocalSubTab(key)}
                        style={{
                          ...tabBtn,
                          fontFamily: 'inherit',
                          background: localSubTab === key ? '#FFF' : 'transparent',
                          color: localSubTab === key ? C.violet : C.muted,
                          boxShadow: localSubTab === key ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {localSubTab === 'source' ? (
                    <LocalSourcingPanel
                      harness={settings.localCliHarness || 'claude'}
                      existingLeads={leads}
                      setters={setters}
                      callDelayDays={settings.callDelayDays}
                      onOpenSettings={() => setAdminTab('settings')}
                      onImportComplete={handleImportComplete}
                      onToast={showToast}
                    />
                  ) : (
                    <LocalEnrichPanel
                      harness={settings.localCliHarness || 'claude'}
                      leads={leads}
                      checkedIds={checkedIds}
                      onOpenSettings={() => setAdminTab('settings')}
                      onUpdateLead={handleUpdateLead}
                      onToast={showToast}
                    />
                  )}
                </div>
              )}
              {adminTab === 'setters' && (
                <SettersManager
                  setters={setters}
                  leads={leads}
                  onCreateSetter={async (input) => {
                    const created = await partnersService.createSetter(input);
                    setSetters((prev) => [created, ...prev]);
                  }}
                  onUpdateSetter={async (id, patch) => {
                    await partnersService.updateSetter(id, patch);
                    setSetters((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
                    showToast('success', 'Setter mis à jour.');
                  }}
                  onDeleteSetter={async (id) => {
                    await partnersService.deleteSetter(id);
                    setSetters((prev) => prev.filter((s) => s.id !== id));
                    showToast('info', 'Setter supprimé.');
                  }}
                  onToast={showToast}
                />
              )}
              {adminTab === 'settings' && (
                <SettingsPanel
                  settings={settings}
                  isLocalhost={isLocalhost}
                  emailStatus={emailStatus}
                  onSaveSettings={async (next) => {
                    await partnersService.saveSettings(next);
                    setSettings(next);
                    showToast('success', 'Réglages enregistrés.');
                  }}
                />
              )}
            </div>
          </div>
        ) : (
          /* ─── CONTACTS : KPI + LISTE + FICHE ─────────────────── */
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '20px 28px 24px', gap: 16 }}>
            {isAdminView && (
              <div style={{ ...card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))', overflow: 'hidden', flexShrink: 0 }}>
                {kpiItems.map((k, i) => {
                  const on = filterStage === k.stage;
                  return (
                    <button
                      key={k.stage}
                      type="button"
                      onClick={() => setFilterStage(k.stage)}
                      style={{
                        padding: '12px 14px',
                        border: 'none',
                        borderLeft: i ? `1px solid ${C.line}` : 'none',
                        boxShadow: on ? `inset 0 -2px 0 ${C.violet}` : 'none',
                        background: on ? C.tint : '#FFF',
                        fontFamily: 'inherit',
                        textAlign: 'left',
                        cursor: 'pointer',
                        minWidth: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: C.muted, whiteSpace: 'nowrap' }}>
                        <span style={{ width: 6, height: 6, borderRadius: 9, background: k.color, flexShrink: 0 }} />
                        {k.label}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                        <span style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 600, lineHeight: 1, color: C.ink }}>{k.value}</span>
                        {k.note && <span style={{ fontSize: 11, fontWeight: 600, color: k.color }}>{k.note}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 16 }}>
              {/* Liste des contacts */}
              <aside style={{ ...card, width: 430, minWidth: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: 14, borderBottom: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} color={C.faint} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Entreprise, email, ville, téléphone…"
                      style={{ ...inputStyle, padding: '9px 12px 9px 34px', fontSize: 12.5, fontFamily: 'inherit', background: C.panel }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 6 }}>
                    {isAdminView && (
                      <>
                        <Select
                          value={filterBatch}
                          onChange={setFilterBatch}
                          options={[{ value: 'all', label: 'Tous les lots' }, ...batches.map((b) => ({ value: b.id, label: b.name }))]}
                          style={smallSelect}
                        />
                        <Select
                          value={filterSetter}
                          onChange={setFilterSetter}
                          options={[
                            { value: 'all', label: 'Tous les setters' },
                            { value: 'unassigned', label: 'Non attribués' },
                            ...setters.map((s) => ({ value: s.id, label: s.name })),
                          ]}
                          style={smallSelect}
                        />
                      </>
                    )}
                    <Select
                      value={filterSector}
                      onChange={setFilterSector}
                      options={[{ value: 'all', label: 'Tous secteurs' }, ...sectors.map((s) => ({ value: s, label: s }))]}
                      style={smallSelect}
                    />
                    <Select
                      value={filterPhone}
                      onChange={(val) => setFilterPhone(val as 'all' | 'has_phone' | 'no_phone')}
                      options={[
                        { value: 'all', label: 'Tél. : tous' },
                        { value: 'has_phone', label: 'Avec tél.' },
                        { value: 'no_phone', label: 'Tél. à trouver' },
                      ]}
                      style={smallSelect}
                    />
                    <Select
                      value={filterWebsite}
                      onChange={(val) => setFilterWebsite(val as 'all' | 'has_website' | 'no_website')}
                      options={[
                        { value: 'all', label: 'Site : tous' },
                        { value: 'has_website', label: 'Avec site web' },
                        { value: 'no_website', label: 'Sans site web' },
                      ]}
                      style={smallSelect}
                    />
                  </div>
                </div>

                {/* Sélection & actions groupées */}
                <div
                  style={{
                    padding: '8px 14px',
                    borderBottom: `1px solid ${C.line}`,
                    background: checkedIds.size > 0 ? C.tint : '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                    minHeight: 44,
                  }}
                >
                  <button
                    type="button"
                    onClick={toggleAllVisible}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: 'none', background: 'transparent', color: checkedIds.size > 0 ? C.ink : C.muted, fontSize: 12, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', padding: 0 }}
                  >
                    {allChecked ? <CheckSquare size={15} color={C.violet} /> : <Square size={15} />}
                    {checkedIds.size > 0 ? `${checkedIds.size} sélectionné${checkedIds.size > 1 ? 's' : ''}` : `Tout sélectionner (${visibleLeads.length})`}
                  </button>

                  {checkedIds.size > 0 && (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      {isAdminView && (
                        <>
                          <div style={{ width: 150 }}>
                            <Select
                              value={bulkSetterId}
                              onChange={setBulkSetterId}
                              options={[
                                { value: '', label: 'Remettre au pool' },
                                { value: '__round_robin__', label: 'Répartir équitablement' },
                                ...setters.filter((s) => s.active).map((s) => ({ value: s.id, label: `→ ${s.name}` })),
                              ]}
                              style={{ padding: '5px 8px', fontSize: 11.5 }}
                            />
                          </div>
                          <button type="button" onClick={handleBulkAssign} style={{ ...ghostBtn, height: 28, padding: '0 10px', fontSize: 11.5 }}>
                            Attribuer
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={bulkSending}
                        onClick={handleBulkSendEmails}
                        style={{ ...ghostBtn, height: 28, padding: '0 10px', fontSize: 11.5, background: C.violet, borderColor: C.violet, color: '#FFF', opacity: bulkSending ? 0.6 : 1 }}
                      >
                        <Send size={12} /> {bulkSending ? 'Envoi…' : 'Envoyer les mails'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Liste scrollable */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {visibleLeads.length === 0 ? (
                    <div style={{ padding: '48px 28px', textAlign: 'center', color: C.muted, fontSize: 13, lineHeight: 1.5 }}>
                      <span style={{ width: 44, height: 44, borderRadius: 14, background: C.raised, display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                        <Filter size={18} color={C.faint} />
                      </span>
                      {leads.length === 0 && isAdminView
                        ? 'Aucun contact en base pour le moment.'
                        : 'Aucun contact dans cette vue.'}
                    </div>
                  ) : (
                    visibleLeads.map((lead) => (
                      <LeadRow
                        key={lead.id}
                        lead={lead}
                        selected={selectedLead?.id === lead.id}
                        checked={checkedIds.has(lead.id)}
                        assignedName={isAdminView && lead.assignedSetterId ? setterMap.get(lead.assignedSetterId)?.firstName : undefined}
                        onSelect={() => setSelectedLeadId(lead.id)}
                        onToggle={() => toggleCheck(lead.id)}
                      />
                    ))
                  )}
                </div>
              </aside>

              {/* Fiche d'action */}
              <section style={{ flex: 1, minWidth: 0, overflowY: 'auto', borderRadius: 16 }}>
                {selectedLead ? (
                  <LeadDetailPanel
                    lead={selectedLead}
                    settings={settings}
                    setters={setters}
                    currentSetter={currentSetter}
                    isAdmin={isAdminView}
                    isLocalhost={isLocalhost}
                    emailConfigured={emailStatus.configured}
                    onUpdateLead={handleUpdateLead}
                    onDeleteLead={isAdminView ? handleDeleteLead : undefined}
                    onToast={showToast}
                  />
                ) : (
                  <div style={{ ...card, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, color: C.muted, textAlign: 'center', padding: 24 }}>
                    <span style={{ width: 52, height: 52, borderRadius: 16, background: C.tint, display: 'grid', placeItems: 'center', marginBottom: 8 }}>
                      <Users size={22} color={C.violet} />
                    </span>
                    <div style={{ fontFamily: DISPLAY, fontSize: 20, fontWeight: 600, color: C.ink }}>Choisissez un contact</div>
                    <div style={{ fontSize: 13 }}>Sa fiche, l’email et le script d’appel s’ouvrent ici.</div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Éléments d'interface ─────────────────────────────────────

type NavItem = {
  key: string;
  label: string;
  icon: typeof Users;
  color: string;
  badge?: number | null;
  count?: number;
};
type NavSection = { group: string | null; items: NavItem[] };

function Brand({ small }: { small?: boolean }) {
  const size = small ? 26 : 34;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: small ? 8 : 10 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ozirus-mark.png" alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain', borderRadius: size * 0.26 }} />
      <span style={{ fontFamily: DISPLAY, fontSize: small ? 18 : 22, fontWeight: 600, color: C.ink }}>Ozirus</span>
      <span style={{ fontSize: small ? 12.5 : 14, fontWeight: 500, color: C.muted }}>Partners</span>
    </div>
  );
}

const AVATAR_COLORS = ['#7967FF', '#F97316', '#16A34A', '#2563EB', '#DB2777', '#0D9488', '#F59E0B', '#8B5CF6'];
function avatarColor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

function LeadRow({
  lead,
  selected,
  checked,
  assignedName,
  onSelect,
  onToggle,
}: {
  lead: PartnerLead;
  selected: boolean;
  checked: boolean;
  assignedName?: string;
  onSelect: () => void;
  onToggle: () => void;
}) {
  const ready = isReadyToCall(lead);
  const daysLeft = daysUntilCall(lead);
  const tone = avatarColor(lead.sector || lead.company || '?');
  const emailSent = lead.emailStatus === 'sent' || lead.emailStatus === 'replied';

  return (
    <div
      onClick={onSelect}
      style={{
        padding: '12px 14px',
        borderBottom: `1px solid ${C.line}`,
        background: selected ? C.tint : '#FFF',
        boxShadow: selected ? `inset 3px 0 0 ${C.violet}` : 'none',
        cursor: 'pointer',
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      <button
        type="button"
        aria-label={checked ? 'Désélectionner' : 'Sélectionner'}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        style={{ border: 'none', background: 'transparent', padding: 0, marginTop: 9, cursor: 'pointer', color: checked ? C.violet : C.faint, display: 'grid' }}
      >
        {checked ? <CheckSquare size={15} /> : <Square size={15} />}
      </button>

      <span
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          flexShrink: 0,
          background: tone + '1A',
          color: tone,
          display: 'grid',
          placeItems: 'center',
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {(lead.company || '?').trim().charAt(0).toUpperCase()}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {lead.company}
          </div>
          {lead.stopReceived ? (
            <span style={chip('#B91C1C', '#FEE2E2')}>
              <Ban size={10} /> STOP
            </span>
          ) : ready ? (
            <span style={chip(C.violet, C.tint)}>
              <PhoneCall size={10} /> À appeler
            </span>
          ) : lead.callStatus === 'meeting_booked' ? (
            <span style={chip('#15803D', '#DCFCE7')}>
              <CalendarCheck size={10} /> RDV pris
            </span>
          ) : daysLeft !== null && daysLeft > 0 ? (
            <span style={chip('#B45309', '#FEF3C7')}>Appel J-{daysLeft}</span>
          ) : null}
        </div>

        <div style={{ fontSize: 12, color: C.muted, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {[lead.sector, lead.city].filter(Boolean).join(' · ') || '—'}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 7, flexWrap: 'wrap' }}>
          <span
            style={chip(
              emailSent ? '#15803D' : lead.emailStatus === 'bounced' ? '#B91C1C' : C.muted,
              emailSent ? '#DCFCE7' : lead.emailStatus === 'bounced' ? '#FEE2E2' : C.raised
            )}
          >
            <Mail size={10} /> {EMAIL_STATUS_LABELS[lead.emailStatus]}
          </span>
          {(lead.emailOpenCount || 0) > 0 && (
            <span style={chip('#6D28D9', '#EDE9FE')}>
              <Eye size={10} /> ×{lead.emailOpenCount}
            </span>
          )}
          {(lead.emailClickCount || 0) > 0 && (
            <span style={chip('#1D4ED8', '#DBEAFE')}>
              <MousePointerClick size={10} /> ×{lead.emailClickCount}
            </span>
          )}
          {lead.emailTrackingStatus === 'bounced' && (
            <span style={chip('#B91C1C', '#FEE2E2')}>
              <AlertTriangle size={10} /> Bounce
            </span>
          )}
          <span style={chip(lead.phone ? C.body : '#C2410C', lead.phone ? C.raised : '#FFF7ED')}>
            <PhoneCall size={10} /> {lead.phone || 'Tél. à trouver'}
          </span>
          {assignedName && <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, color: C.violet }}>{assignedName}</span>}
        </div>
      </div>
    </div>
  );
}
