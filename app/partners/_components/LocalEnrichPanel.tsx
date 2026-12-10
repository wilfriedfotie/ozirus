'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Phone,
  Play,
  Settings,
  Square,
  Terminal,
  UserCheck,
} from 'lucide-react';
import { Select } from '@/components/forms/Select';
import { ADMIN, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import { DISPLAY } from './theme';
import { buildDedupeKeys } from '@/lib/partners/dedupe';
import { LOCAL_CLI_HARNESS_LABELS, type LocalCliHarness, type PartnerLead } from '@/lib/partners/types';

interface EnrichedItem {
  id: string;
  company: string;
  phone?: string;
  phoneType?: string;
  ceoName?: string;
  ceoRole?: string;
  nominativeEmail?: string;
  sourceUrl?: string;
}

interface Props {
  harness: LocalCliHarness;
  leads: PartnerLead[];
  checkedIds: Set<string>;
  onOpenSettings: () => void;
  onUpdateLead: (id: string, patch: Partial<PartnerLead>) => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

function isGenericContactRole(role: string): boolean {
  const s = (role || '').trim().toLowerCase();
  if (!s) return true;
  return (
    s.includes('contact général') ||
    s.includes('contact general') ||
    s === 'dirigeant' ||
    s === 'dirigeant / contact général' ||
    s === 'inconnu' ||
    s === 'n.c.'
  );
}

export function LocalEnrichPanel({ harness, leads, checkedIds, onOpenSettings, onUpdateLead, onToast }: Props) {
  const activeLeads = useMemo(
    () => leads.filter((l) => !l.stopReceived && l.emailStatus !== 'stop' && l.callStatus !== 'stop'),
    [leads]
  );

  const missingPhoneLeads = useMemo(
    () => activeLeads.filter((l) => !l.phone?.trim()),
    [activeLeads]
  );
  const missingCeoLeads = useMemo(
    () => activeLeads.filter((l) => isGenericContactRole(l.contactRole)),
    [activeLeads]
  );
  const incompleteLeads = useMemo(
    () => activeLeads.filter((l) => !l.phone?.trim() || isGenericContactRole(l.contactRole)),
    [activeLeads]
  );
  const selectedLeads = useMemo(
    () => activeLeads.filter((l) => checkedIds.has(l.id)),
    [activeLeads, checkedIds]
  );

  const [scope, setScope] = useState<'missing_phone' | 'missing_ceo' | 'incomplete' | 'selected'>(
    selectedLeads.length > 0 ? 'selected' : 'missing_phone'
  );
  const [limitCount, setLimitCount] = useState('10');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<{ processed: number; total: number }>({ processed: 0, total: 0 });
  const [results, setResults] = useState<EnrichedItem[]>([]);

  const abortRef = useRef<AbortController | null>(null);

  const targetPool = useMemo(() => {
    if (scope === 'selected') return selectedLeads;
    if (scope === 'missing_phone') return missingPhoneLeads;
    if (scope === 'missing_ceo') return missingCeoLeads;
    return incompleteLeads;
  }, [scope, selectedLeads, missingPhoneLeads, missingCeoLeads, incompleteLeads]);

  const batchToRun = useMemo(
    () => targetPool.slice(0, Number(limitCount) || 10),
    [targetPool, limitCount]
  );

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunning(false);
    onToast('info', 'Enrichissement arrêté — les résultats déjà trouvés sont enregistrés.');
  };

  const applyEnrichedItems = async (items: EnrichedItem[]) => {
    const leadMap = new Map(leads.map((l) => [l.id, l]));
    for (const item of items) {
      const existing = leadMap.get(item.id);
      if (!existing) continue;

      const patch: Partial<PartnerLead> = {};
      let changed = false;

      if (item.phone && !existing.phone?.trim()) {
        patch.phone = item.phone;
        if (item.phoneType) patch.phoneType = item.phoneType;
        if (existing.callStatus === 'phone_missing') {
          patch.callStatus = 'to_call';
        }
        changed = true;
      }

      if (item.ceoName) {
        const formatted = item.ceoRole ? `${item.ceoName} (${item.ceoRole})` : item.ceoName;
        if (isGenericContactRole(existing.contactRole)) {
          patch.contactRole = formatted;
          changed = true;
        }
      }

      if (item.nominativeEmail && (!existing.email || existing.emailType?.toLowerCase().includes('générique'))) {
        // On complète si l'email était vide ; sinon on le note dans les notes d'appel pour ne pas écraser l'historique d'envoi
        if (!existing.email) {
          patch.email = item.nominativeEmail;
          patch.emailType = 'Nominatif';
          changed = true;
        } else if (!existing.callNotes?.includes(item.nominativeEmail)) {
          patch.callNotes = [existing.callNotes, `Email CEO trouvé : ${item.nominativeEmail}`]
            .filter(Boolean)
            .join('\n');
          changed = true;
        }
      }

      if (changed) {
        const keys = buildDedupeKeys({
          email: patch.email ?? existing.email,
          website: existing.website,
          phone: patch.phone ?? existing.phone,
          company: existing.company,
          city: existing.city,
        });
        await onUpdateLead(existing.id, { ...patch, ...keys });
      }
    }
  };

  const handleRun = async () => {
    if (batchToRun.length === 0) {
      onToast('info', 'Aucune entreprise à enrichir dans cette sélection.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setRunning(true);
    setResults([]);
    setProgress({ processed: 0, total: batchToRun.length });

    try {
      const res = await fetch('/api/partners/local-enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          tool: harness,
          leads: batchToRun.map((l) => ({
            id: l.id,
            company: l.company,
            city: l.city,
            country: l.country,
            website: l.website,
            sector: l.sector,
            phone: l.phone,
            contactRole: l.contactRole,
            email: l.email,
          })),
        }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        onToast('error', err?.error || 'Impossible de lancer Claude.');
        setRunning(false);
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
              processed?: number;
              totalLeads?: number;
              items?: EnrichedItem[];
              phonesFound?: number;
              ceosFound?: number;
            };

            if (evt.type === 'error') {
              onToast('error', evt.message || 'Erreur Claude');
            } else if (evt.type === 'enriched') {
              setProgress({
                processed: evt.processed || 0,
                total: evt.totalLeads || batchToRun.length,
              });
              const items = evt.items || [];
              if (items.length > 0) {
                setResults((prev) => [...prev, ...items]);
                await applyEnrichedItems(items);
              }
            } else if (evt.type === 'done') {
              onToast(
                'success',
                `Terminé ! ${evt.phonesFound || 0} téléphone(s) et ${evt.ceosFound || 0} CEO/dirigeant(s) ajoutés.`
              );
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        onToast('error', "Erreur pendant l'enrichissement global.");
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${ADMIN.border}`,
          borderRadius: 16,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Phone size={13} color={ADMIN.primary} /> Enrichisseur Global IA — Téléphones manquants &amp; Dirigeants / CEO
            </div>
            <p style={{ margin: 0, fontSize: 13, color: ADMIN.muted }}>
              Fouille chaque entreprise (site officiel, mentions légales, Pappers, Societe.com, PagesJaunes) par vagues de 5 pour compléter les numéros « Tél. à trouver » et identifier le nom du CEO / gérant, avec sauvegarde automatique en base.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: '5px 10px',
              borderRadius: 999,
              border: `1px solid ${ADMIN.border}`,
              background: ADMIN.surface,
              color: ADMIN.ink,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Settings size={12} color={ADMIN.primary} /> Harness : {LOCAL_CLI_HARNESS_LABELS[harness]}
          </button>
        </div>

        {/* Résumé de la base */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 12, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#C2410C' }}>Tél. à trouver</div>
            <div style={{ fontSize: 24, fontWeight: 600, fontFamily: DISPLAY, color: '#9A3412', marginTop: 4 }}>{missingPhoneLeads.length}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: '#F5F3FF', border: '1px solid #DDD6FE' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#6D28D9' }}>CEO / Dirigeant inconnu</div>
            <div style={{ fontSize: 24, fontWeight: 600, fontFamily: DISPLAY, color: '#4C1D95', marginTop: 4 }}>{missingCeoLeads.length}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: ADMIN.surface, border: `1px solid ${ADMIN.border}` }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: ADMIN.muted }}>Contacts incomplets</div>
            <div style={{ fontSize: 24, fontWeight: 600, fontFamily: DISPLAY, color: ADMIN.ink, marginTop: 4 }}>{incompleteLeads.length}</div>
          </div>
        </div>

        {/* Paramètres */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Cible à enrichir</label>
            <Select
              value={scope}
              onChange={(v) => setScope(v as 'missing_phone' | 'missing_ceo' | 'incomplete' | 'selected')}
              options={[
                { value: 'missing_phone', label: `Sans téléphone (${missingPhoneLeads.length})` },
                { value: 'missing_ceo', label: `Sans nom de CEO / dirigeant (${missingCeoLeads.length})` },
                { value: 'incomplete', label: `Tél. OU CEO manquant (${incompleteLeads.length})` },
                ...(selectedLeads.length > 0
                  ? [{ value: 'selected', label: `Contacts cochés (${selectedLeads.length})` }]
                  : []),
              ]}
            />
          </div>

          <div>
            <label style={labelStyle}>Nombre d&apos;entreprises par run</label>
            <Select
              value={limitCount}
              onChange={setLimitCount}
              options={[
                { value: '5', label: '5 entreprises (1 vague · rapide)' },
                { value: '10', label: '10 entreprises (2 vagues)' },
                { value: '15', label: '15 entreprises (3 vagues)' },
                { value: '20', label: '20 entreprises (4 vagues)' },
                { value: '30', label: '30 entreprises (6 vagues)' },
              ]}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              disabled={running || batchToRun.length === 0}
              onClick={handleRun}
              style={{
                ...primaryBtnStyle,
                opacity: running || batchToRun.length === 0 ? 0.6 : 1,
                cursor: running || batchToRun.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <Play size={15} />
              {running
                ? `En cours (${progress.processed}/${progress.total})...`
                : `Enrichir ${batchToRun.length} entreprise${batchToRun.length > 1 ? 's' : ''}`}
            </button>

            {running && (
              <button
                type="button"
                onClick={handleStop}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1px solid #FECACA',
                  background: '#FEF2F2',
                  color: '#DC2626',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Square size={13} /> Stop
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Barre de progression discrète */}
      {running && (
        <div
          style={{
            background: '#F5F3FF',
            border: '1px solid #DDD6FE',
            borderRadius: 14,
            padding: '14px 18px',
            color: '#5B21B6',
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Terminal size={15} /> Recherche des téléphones &amp; CEO en cours…
            </span>
            <span>
              {progress.processed} / {progress.total}
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 999, background: '#DDD6FE', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progress.total > 0 ? Math.round((progress.processed / progress.total) * 100) : 0}%`,
                background: ADMIN.primary,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* Tableau des résultats trouvés & sauvegardés */}
      {results.length > 0 && (
        <div
          style={{
            background: '#FFF',
            border: `1px solid ${ADMIN.border}`,
            borderRadius: 16,
            padding: 20,
          }}
        >
          <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6, color: '#15803D' }}>
            <CheckCircle2 size={14} /> Résultats enrichis et sauvegardés en base ({results.length})
          </div>
          <div style={{ maxHeight: 340, overflow: 'auto', border: `1px solid ${ADMIN.border}`, borderRadius: 12 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: ADMIN.surface, textAlign: 'left', color: ADMIN.muted }}>
                  <th style={{ padding: '10px 12px' }}>Entreprise</th>
                  <th style={{ padding: '10px 12px' }}>Téléphone trouvé</th>
                  <th style={{ padding: '10px 12px' }}>CEO / Dirigeant trouvé</th>
                  <th style={{ padding: '10px 12px' }}>Source</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${ADMIN.border}` }}>
                    <td style={{ padding: '9px 12px', fontWeight: 700, color: ADMIN.ink }}>{r.company}</td>
                    <td style={{ padding: '9px 12px', color: r.phone ? '#15803D' : ADMIN.faint, fontWeight: r.phone ? 700 : 400 }}>
                      {r.phone ? `${r.phone}${r.phoneType ? ` (${r.phoneType})` : ''}` : '—'}
                    </td>
                    <td style={{ padding: '9px 12px', color: r.ceoName ? '#5B21B6' : ADMIN.faint, fontWeight: r.ceoName ? 700 : 400 }}>
                      {r.ceoName ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <UserCheck size={12} /> {r.ceoName} {r.ceoRole ? `(${r.ceoRole})` : ''}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ padding: '9px 12px', fontSize: 11 }}>
                      {r.sourceUrl ? (
                        <a href={r.sourceUrl} target="_blank" rel="noreferrer" style={{ color: ADMIN.primary }}>
                          Voir source
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
