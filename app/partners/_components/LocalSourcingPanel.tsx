'use client';

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  Settings,
  Square,
  Terminal,
  Upload,
} from 'lucide-react';
import { Select } from '@/components/forms/Select';
import { ADMIN, inputStyle, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import { analyzeImport } from '@/lib/partners/dedupe';
import { parseLeadsFromCsvText } from '@/lib/partners/excel';
import {
  LOCAL_CLI_HARNESS_LABELS,
  type ImportAnalysis,
  type LocalCliHarness,
  type PartnerLead,
  type PartnerSetter,
} from '@/lib/partners/types';

interface Props {
  harness: LocalCliHarness;
  existingLeads: PartnerLead[];
  setters: PartnerSetter[];
  callDelayDays: number;
  onOpenSettings: () => void;
  onImportComplete: (payload: {
    batchName: string;
    fileName: string;
    analysis: ImportAnalysis;
    assignMode: 'unassigned' | 'single' | 'round_robin';
    singleSetterId: string;
  }) => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

const SECTOR_PRESETS = [
  'Garage automobile',
  'Concession automobile',
  'Expertise comptable',
  'Agence immobilière',
  'Transport / logistique',
  'Clinique / Cabinet dentaire',
  'Plomberie / Chauffage / BTP',
];

export function LocalSourcingPanel({
  harness,
  existingLeads,
  setters,
  callDelayDays,
  onOpenSettings,
  onImportComplete,
  onToast,
}: Props) {
  const [sector, setSector] = useState('Garage automobile');
  const [city, setCity] = useState('Toulouse');
  const [country, setCountry] = useState('France');
  const [count, setCount] = useState('15');
  const [extraInstructions, setExtraInstructions] = useState('');

  const [running, setRunning] = useState(false);
  const [analysis, setAnalysis] = useState<ImportAnalysis | null>(null);
  const [batchName, setBatchName] = useState('');
  const [assignMode, setAssignMode] = useState<'unassigned' | 'single' | 'round_robin'>('unassigned');
  const [singleSetterId, setSingleSetterId] = useState('');
  const [importing, setImporting] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const activeSetters = setters.filter((s) => s.active);

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunning(false);
    onToast('info', 'Sourcing arrêté.');
  };

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sector.trim() || !city.trim()) {
      onToast('error', 'Indiquez un secteur et une ville.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setRunning(true);
    setAnalysis(null);

    const excludeCompanies = existingLeads
      .filter((l) => !city.trim() || l.city.toLowerCase().includes(city.trim().toLowerCase()) || l.sector.toLowerCase().includes(sector.trim().toLowerCase()))
      .map((l) => `${l.company}${l.city ? ` (${l.city})` : ''}`)
      .slice(0, 60);

    try {
      const res = await fetch('/api/partners/local-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          tool: harness,
          sector: sector.trim(),
          city: city.trim(),
          country: country.trim() || 'France',
          count: Number(count) || 15,
          extraInstructions: extraInstructions.trim(),
          excludeCompanies,
        }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        onToast('error', err?.error || 'Impossible de lancer le CLI.');
        setRunning(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const chunk of parts) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const evt = JSON.parse(line.slice(5).trim()) as {
              type: string;
              text?: string;
              command?: string;
              message?: string;
              exitCode?: number;
              csv?: string | null;
            };

            if (evt.type === 'error') {
              onToast('error', evt.message || 'Erreur CLI');
            } else if (evt.type === 'done') {
              if (evt.csv) {
                try {
                  const parsed = parseLeadsFromCsvText(evt.csv, callDelayDays);
                  const result = analyzeImport(parsed.rows, existingLeads, parsed.ignoredRowCount);
                  setAnalysis(result);
                  setBatchName(
                    `Sourcing ${harness} — ${sector.trim()} ${city.trim()} (${new Date().toISOString().slice(0, 10)})`
                  );
                  onToast(
                    'success',
                    `${result.stats.newCount} nouvelles entreprises trouvées (${result.duplicates.length} doublons épurés).`
                  );
                } catch (parseErr) {
                  onToast(
                    'error',
                    parseErr instanceof Error
                      ? parseErr.message
                      : 'CSV détecté mais impossible à parser.'
                  );
                }
              } else {
                onToast('info', 'Exécution terminée mais aucun bloc CSV 24 colonnes détecté dans la sortie.');
              }
            }
          } catch {
            // ignore malformed SSE chunk
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        onToast('error', 'Erreur pendant le sourcing local.');
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const handleConfirmImport = async () => {
    if (!analysis || analysis.newLeads.length === 0) return;
    if (assignMode === 'single' && !singleSetterId) {
      onToast('error', 'Choisissez un setter.');
      return;
    }
    setImporting(true);
    try {
      await onImportComplete({
        batchName: batchName.trim() || `Sourcing ${harness} ${new Date().toISOString().slice(0, 10)}`,
        fileName: `sourcing-${harness}.csv`,
        analysis,
        assignMode,
        singleSetterId,
      });
      setAnalysis(null);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Configuration sourcing */}
      <form
        onSubmit={handleRun}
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Terminal size={13} color={ADMIN.primary} /> Sourcer de nouvelles entreprises en mode console (Localhost uniquement)
            </div>
            <p style={{ margin: 0, fontSize: 13, color: ADMIN.muted }}>
              Pilote directement <code>claude</code>, <code>codex</code> ou <code>agy</code> sur ta machine, génère un lot au format 24 colonnes Ozirus et l&apos;épure automatiquement contre ta base existante.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
        </div>

        {/* Paramètres de ciblage */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Secteur d&apos;activité</label>
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="Ex: Garage automobile"
              style={inputStyle}
              required
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
              {SECTOR_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSector(preset)}
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 6,
                    border: `1px solid ${ADMIN.border}`,
                    background: ADMIN.surface,
                    color: ADMIN.muted,
                    cursor: 'pointer',
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Ville / Zone</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ex: Toulouse, Lyon, Bordeaux..."
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Pays</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Nombre d&apos;entreprises</label>
            <Select
              value={count}
              onChange={setCount}
              options={[
                { value: '5', label: '5 entreprises (test rapide)' },
                { value: '10', label: '10 entreprises' },
                { value: '15', label: '15 entreprises' },
                { value: '25', label: '25 entreprises' },
                { value: '40', label: '40 entreprises' },
              ]}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Consignes supplémentaires (optionnel)</label>
          <input
            type="text"
            value={extraInstructions}
            onChange={(e) => setExtraInstructions(e.target.value)}
            placeholder="Ex: Privilégier les PME avec téléphone fixe/mobile et email nominatif ou contact@"
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            type="submit"
            disabled={running}
            style={{
              ...primaryBtnStyle,
              width: 'auto',
              padding: '12px 22px',
              opacity: running ? 0.65 : 1,
              cursor: running ? 'not-allowed' : 'pointer',
            }}
          >
            <Play size={15} /> {running ? 'Sourcing en cours...' : 'Lancer le sourcing'}
          </button>

          {running && (
            <button
              type="button"
              onClick={handleStop}
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                border: '1px solid #FECACA',
                background: '#FEF2F2',
                color: '#DC2626',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Square size={14} /> Arrêter
            </button>
          )}
        </div>
      </form>

      {/* Indicateur de chargement discret */}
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
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Terminal size={15} /> Recherche en cours via {LOCAL_CLI_HARNESS_LABELS[harness]} ({count} entreprises · {sector} à {city})…
        </div>
      )}

      {/* Résultat épuré prêt à importer */}
      {analysis && (
        <div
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
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ padding: '10px 16px', borderRadius: 12, background: '#F0FDF4', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} color="#16A34A" />
              <span style={{ fontSize: 14, fontWeight: 800, color: '#14532D' }}>
                {analysis.stats.newCount} nouveaux contacts prêts
              </span>
            </div>
            {analysis.duplicates.length > 0 && (
              <div style={{ padding: '10px 16px', borderRadius: 12, background: '#FFFBEB', border: '1px solid #FDE68A', display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} color="#D97706" />
                <span style={{ fontSize: 13, fontWeight: 800, color: '#92400E' }}>
                  {analysis.duplicates.length} doublon(s) / déjà contactés épurés automatiquement
                </span>
              </div>
            )}
          </div>

          {analysis.stats.newCount > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, alignItems: 'end' }}>
              <div>
                <label style={labelStyle}>Nom du lot</label>
                <input
                  type="text"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Attribution aux setters</label>
                <Select
                  value={assignMode}
                  onChange={(val) => setAssignMode(val as 'unassigned' | 'single' | 'round_robin')}
                  options={[
                    { value: 'unassigned', label: 'Pool non attribué' },
                    { value: 'single', label: 'Attribuer à un setter' },
                    { value: 'round_robin', label: `Répartir (${activeSetters.length} actifs)` },
                  ]}
                />
              </div>
              {assignMode === 'single' && (
                <div>
                  <label style={labelStyle}>Setter</label>
                  <Select
                    value={singleSetterId}
                    onChange={setSingleSetterId}
                    options={[
                      { value: '', label: 'Choisir un setter...' },
                      ...activeSetters.map((s) => ({ value: s.id, label: s.name })),
                    ]}
                  />
                </div>
              )}
              <div>
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleConfirmImport}
                  style={primaryBtnStyle}
                >
                  <Upload size={15} /> {importing ? 'Import...' : `Importer ${analysis.stats.newCount} contacts`}
                </button>
              </div>
            </div>
          )}

          {analysis.newLeads.length > 0 && (
            <div style={{ maxHeight: 280, overflow: 'auto', border: `1px solid ${ADMIN.border}`, borderRadius: 12 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: ADMIN.surface, textAlign: 'left', color: ADMIN.muted }}>
                    <th style={{ padding: '9px 12px' }}>Entreprise</th>
                    <th style={{ padding: '9px 12px' }}>Ville</th>
                    <th style={{ padding: '9px 12px' }}>Email</th>
                    <th style={{ padding: '9px 12px' }}>Téléphone</th>
                    <th style={{ padding: '9px 12px' }}>Objet personnalisé</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.newLeads.map((l, idx) => (
                    <tr key={idx} style={{ borderTop: `1px solid ${ADMIN.border}` }}>
                      <td style={{ padding: '8px 12px', fontWeight: 700, color: ADMIN.ink }}>{l.company}</td>
                      <td style={{ padding: '8px 12px', color: ADMIN.muted }}>{l.city}</td>
                      <td style={{ padding: '8px 12px', color: ADMIN.ink }}>{l.email}</td>
                      <td style={{ padding: '8px 12px', color: l.phone ? '#15803D' : ADMIN.faint }}>
                        {l.phone || 'Tél. à trouver'}
                      </td>
                      <td style={{ padding: '8px 12px', color: ADMIN.muted }}>{l.emailSubject}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
