'use client';

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ClipboardPaste,
  FileSpreadsheet,
  Filter,
  Upload,
  Users,
} from 'lucide-react';
import { ADMIN, inputStyle, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import { DISPLAY } from './theme';
import { Select } from '@/components/forms/Select';
import { analyzeImport } from '@/lib/partners/dedupe';
import { parseLeadsFromCsvText, parseLeadsFromFile } from '@/lib/partners/excel';
import {
  CALL_STATUS_LABELS,
  EMAIL_STATUS_LABELS,
  type DedupeMatchField,
  type DedupeReason,
  type ImportAnalysis,
  type PartnerLead,
  type PartnerSetter,
} from '@/lib/partners/types';

interface Props {
  existingLeads: PartnerLead[];
  setters: PartnerSetter[];
  callDelayDays: number;
  onImportComplete: (payload: {
    batchName: string;
    fileName: string;
    analysis: ImportAnalysis;
    assignMode: 'unassigned' | 'single' | 'round_robin';
    singleSetterId: string;
  }) => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

const REASON_LABEL: Record<DedupeReason, { label: string; bg: string; color: string }> = {
  stop: { label: 'STOP (Opposition)', bg: '#FEE2E2', color: '#B91C1C' },
  already_contacted: { label: 'Déjà contacté', bg: '#FEF3C7', color: '#92400E' },
  already_in_db: { label: 'Déjà en base', bg: '#E2E8F0', color: '#334155' },
  duplicate_in_file: { label: 'Doublon fichier', bg: '#F1F5F9', color: '#64748B' },
};

const MATCH_FIELD_LABEL: Record<DedupeMatchField, string> = {
  email: 'Email identique',
  phone: 'Téléphone identique',
  domain: 'Site web identique',
  company_city: 'Entreprise + Ville',
};

export function ImportExcelPanel({
  existingLeads,
  setters,
  callDelayDays,
  onImportComplete,
  onToast,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [fileName, setFileName] = useState('');
  const [batchName, setBatchName] = useState('');
  const [analysis, setAnalysis] = useState<ImportAnalysis | null>(null);
  const [previewTab, setPreviewTab] = useState<'new' | 'filtered'>('new');
  const [assignMode, setAssignMode] = useState<'unassigned' | 'single' | 'round_robin'>('unassigned');
  const [singleSetterId, setSingleSetterId] = useState('');
  const [importing, setImporting] = useState(false);

  const activeSetters = setters.filter((s) => s.active);

  const handleFile = async (file: File) => {
    try {
      const parsed = await parseLeadsFromFile(file, callDelayDays);
      const result = analyzeImport(parsed.rows, existingLeads, parsed.ignoredRowCount);
      setFileName(file.name);
      setBatchName(
        `Lot ${file.name.replace(/\.(xlsx|xls|csv)$/i, '')} — ${new Date().toISOString().slice(0, 10)}`
      );
      setAnalysis(result);
      setPreviewTab(result.stats.newCount > 0 ? 'new' : 'filtered');
      onToast(
        'info',
        `${result.stats.totalValidRows} contacts lus : ${result.stats.newCount} nouveaux, ${result.duplicates.length} épurés.`
      );
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Erreur lors de la lecture du fichier.');
    }
  };

  const handleParsePasted = () => {
    if (!csvText.trim()) {
      onToast('error', 'Collez un tableau CSV avant d\'analyser.');
      return;
    }
    try {
      const parsed = parseLeadsFromCsvText(csvText, callDelayDays);
      const result = analyzeImport(parsed.rows, existingLeads, parsed.ignoredRowCount);
      setFileName('import-colle.csv');
      setBatchName(`Lot collé — ${new Date().toISOString().slice(0, 10)}`);
      setAnalysis(result);
      setPreviewTab(result.stats.newCount > 0 ? 'new' : 'filtered');
      onToast(
        'info',
        `${result.stats.totalValidRows} contacts lus : ${result.stats.newCount} nouveaux, ${result.duplicates.length} épurés.`
      );
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Erreur lors de l\'analyse du CSV.');
    }
  };

  const handleConfirmImport = async () => {
    if (!analysis || analysis.newLeads.length === 0) return;
    if (assignMode === 'single' && !singleSetterId) {
      onToast('error', 'Choisissez un setter pour l\'attribution.');
      return;
    }
    if (assignMode === 'round_robin' && activeSetters.length === 0) {
      onToast('error', 'Aucun setter actif pour la répartition équitable.');
      return;
    }
    setImporting(true);
    try {
      await onImportComplete({
        batchName: batchName.trim() || `Lot ${new Date().toISOString().slice(0, 10)}`,
        fileName: fileName || 'import.xlsx',
        analysis,
        assignMode,
        singleSetterId,
      });
      setAnalysis(null);
      setCsvText('');
      setFileName('');
      setBatchName('');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Zone upload / collage */}
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${ADMIN.border}`,
          borderRadius: 16,
          padding: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ ...sectionTitle, marginBottom: 4 }}>Import Excel / CSV avec épuration automatique</div>
            <p style={{ margin: 0, fontSize: 13, color: ADMIN.muted }}>
              Importez votre fichier au format Ozirus (24 colonnes). Les entreprises déjà contactées, déjà en base ou en opposition STOP sont automatiquement détectées et épurées.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPasteMode((v) => !v)}
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: `1px solid ${ADMIN.border}`,
              background: pasteMode ? '#EDE9FE' : '#FFF',
              color: pasteMode ? '#5B21B6' : ADMIN.ink,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <ClipboardPaste size={14} /> {pasteMode ? 'Importer un fichier' : 'Coller un CSV'}
          </button>
        </div>

        {!pasteMode ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${ADMIN.primary}`,
              borderRadius: 14,
              padding: '36px 24px',
              textAlign: 'center',
              background: '#FAFAFF',
              cursor: 'pointer',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />
            <FileSpreadsheet size={34} color={ADMIN.primary} style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: 15, fontWeight: 800, color: ADMIN.ink }}>
              Glissez votre fichier Excel (.xlsx, .xls) ou CSV ici
            </div>
            <div style={{ fontSize: 12, color: ADMIN.muted, marginTop: 6 }}>
              ou cliquez pour sélectionner · Les notes de bas de page et tableaux annexes (RGPD, sources, modèle) sont ignorés automatiquement.
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              rows={7}
              placeholder="Collez ici les lignes CSV (avec l'en-tête N°,Pays,Entreprise,Site web,...)"
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 11 }}
            />
            <div>
              <button
                type="button"
                onClick={handleParsePasted}
                style={{ ...primaryBtnStyle, width: 'auto', padding: '10px 18px', fontSize: 13 }}
              >
                <Filter size={14} /> Analyser &amp; Épurer le CSV
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Résultat de l'analyse */}
      {analysis && (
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
          {/* Compteurs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 12, background: '#F0FDF4', border: '1px solid #BBF7D0' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#15803D', display: 'flex', alignItems: 'center', gap: 5 }}>
                <CheckCircle2 size={13} /> Nouveaux à importer
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, fontFamily: DISPLAY, color: '#14532D', marginTop: 4 }}>
                {analysis.stats.newCount}
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: '#FFFBEB', border: '1px solid #FDE68A' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#92400E', display: 'flex', alignItems: 'center', gap: 5 }}>
                <AlertTriangle size={13} /> Déjà contactés (épurés)
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, fontFamily: DISPLAY, color: '#78350F', marginTop: 4 }}>
                {analysis.stats.alreadyContactedCount}
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: '#FEF2F2', border: '1px solid #FECACA' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#B91C1C', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Ban size={13} /> Oppositions STOP
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, fontFamily: DISPLAY, color: '#7F1D1D', marginTop: 4 }}>
                {analysis.stats.stopCount}
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: '#F8FAFC', border: `1px solid ${ADMIN.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: ADMIN.muted }}>Déjà en base / doublons</div>
              <div style={{ fontSize: 26, fontWeight: 600, fontFamily: DISPLAY, color: ADMIN.ink, marginTop: 4 }}>
                {analysis.stats.alreadyInDbCount + analysis.stats.duplicateInFileCount}
              </div>
            </div>
          </div>

          {/* Options d'attribution du lot */}
          {analysis.stats.newCount > 0 && (
            <div
              style={{
                background: ADMIN.surface,
                border: `1px solid ${ADMIN.border}`,
                borderRadius: 12,
                padding: 16,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 14,
                alignItems: 'end',
              }}
            >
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
                    { value: 'unassigned', label: 'Laisser dans le pool (non attribué)' },
                    { value: 'single', label: 'Attribuer tout le lot à un setter' },
                    {
                      value: 'round_robin',
                      label: `Répartir équitablement (${activeSetters.length} setter${activeSetters.length > 1 ? 's' : ''} actif${activeSetters.length > 1 ? 's' : ''})`,
                    },
                  ]}
                />
              </div>

              {assignMode === 'single' && (
                <div>
                  <label style={labelStyle}>Setter destinataire</label>
                  <Select
                    value={singleSetterId}
                    onChange={setSingleSetterId}
                    placeholder="Choisir un setter..."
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
                  <Upload size={15} />
                  {importing
                    ? 'Import en cours...'
                    : `Importer ${analysis.stats.newCount} nouveau${analysis.stats.newCount > 1 ? 'x' : ''}`}
                </button>
              </div>
            </div>
          )}

          {/* Prévisualisation Nouveaux vs Épurés */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => setPreviewTab('new')}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: 'none',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: previewTab === 'new' ? ADMIN.primary : '#F1F5F9',
                  color: previewTab === 'new' ? '#FFF' : ADMIN.muted,
                }}
              >
                Nouveaux contacts ({analysis.newLeads.length})
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('filtered')}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: 'none',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: previewTab === 'filtered' ? '#0F172A' : '#F1F5F9',
                  color: previewTab === 'filtered' ? '#FFF' : ADMIN.muted,
                }}
              >
                Épurés / Bloqués ({analysis.duplicates.length})
              </button>
              {analysis.ignoredRowCount > 0 && (
                <span style={{ marginLeft: 'auto', fontSize: 11, color: ADMIN.faint, alignSelf: 'center' }}>
                  {analysis.ignoredRowCount} ligne(s) hors-tableau (notes/RGPD) ignorées
                </span>
              )}
            </div>

            <div style={{ maxHeight: 360, overflow: 'auto', border: `1px solid ${ADMIN.border}`, borderRadius: 12 }}>
              {previewTab === 'new' ? (
                analysis.newLeads.length === 0 ? (
                  <div style={{ padding: 28, textAlign: 'center', color: ADMIN.muted, fontSize: 13 }}>
                    Aucun nouveau contact à importer — toutes les entreprises de ce fichier sont déjà dans votre base.
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr style={{ background: ADMIN.surface, textAlign: 'left', color: ADMIN.muted }}>
                        <th style={{ padding: '10px 12px' }}>Entreprise</th>
                        <th style={{ padding: '10px 12px' }}>Secteur</th>
                        <th style={{ padding: '10px 12px' }}>Ville</th>
                        <th style={{ padding: '10px 12px' }}>Email</th>
                        <th style={{ padding: '10px 12px' }}>Téléphone</th>
                        <th style={{ padding: '10px 12px' }}>Perso.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.newLeads.slice(0, 100).map((lead, i) => (
                        <tr key={i} style={{ borderTop: `1px solid ${ADMIN.border}` }}>
                          <td style={{ padding: '9px 12px', fontWeight: 700, color: ADMIN.ink }}>{lead.company}</td>
                          <td style={{ padding: '9px 12px', color: ADMIN.muted }}>{lead.sector}</td>
                          <td style={{ padding: '9px 12px', color: ADMIN.muted }}>{lead.city}</td>
                          <td style={{ padding: '9px 12px', color: ADMIN.ink }}>{lead.email}</td>
                          <td style={{ padding: '9px 12px', color: lead.phone ? '#15803D' : ADMIN.faint }}>
                            {lead.phone || 'Tél. à trouver'}
                          </td>
                          <td style={{ padding: '9px 12px', color: ADMIN.muted }}>{lead.personalizationLevel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              ) : analysis.duplicates.length === 0 ? (
                <div style={{ padding: 28, textAlign: 'center', color: ADMIN.muted, fontSize: 13 }}>
                  Aucun doublon détecté dans ce fichier.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: ADMIN.surface, textAlign: 'left', color: ADMIN.muted }}>
                      <th style={{ padding: '10px 12px' }}>Entreprise (fichier)</th>
                      <th style={{ padding: '10px 12px' }}>Raison d&apos;épuration</th>
                      <th style={{ padding: '10px 12px' }}>Critère détecté</th>
                      <th style={{ padding: '10px 12px' }}>Statut existant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.duplicates.slice(0, 100).map((dup, i) => {
                      const badge = REASON_LABEL[dup.reason];
                      return (
                        <tr key={i} style={{ borderTop: `1px solid ${ADMIN.border}` }}>
                          <td style={{ padding: '9px 12px', fontWeight: 700, color: ADMIN.ink }}>
                            {dup.incoming.company}
                            <div style={{ fontSize: 11, fontWeight: 400, color: ADMIN.muted }}>
                              {dup.incoming.email || dup.incoming.phone || dup.incoming.website}
                            </div>
                          </td>
                          <td style={{ padding: '9px 12px' }}>
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 800,
                                padding: '3px 8px',
                                borderRadius: 999,
                                background: badge.bg,
                                color: badge.color,
                              }}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td style={{ padding: '9px 12px', color: ADMIN.muted }}>
                            {MATCH_FIELD_LABEL[dup.matchField]}
                          </td>
                          <td style={{ padding: '9px 12px', color: ADMIN.muted }}>
                            {dup.existingLead ? (
                              <>
                                Email : <strong>{EMAIL_STATUS_LABELS[dup.existingLead.emailStatus]}</strong> · Appel :{' '}
                                <strong>{CALL_STATUS_LABELS[dup.existingLead.callStatus]}</strong>
                              </>
                            ) : (
                              'Présent plus haut dans ce fichier'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
