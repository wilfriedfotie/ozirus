'use client';

// Écran admin de la liste d'attente IA LEVERAGE. Ne reçoit des données que si le composant serveur parent a
// validé l'accès ; chaque modification repasse par une action serveur qui revérifie l'accès.
// Layout split-screen standard du backoffice (panneau gauche 480px, fiche à droite).
import React, { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Mail, MessageCircle, Search, Trash2, Users } from 'lucide-react';
import { Select } from '@/components/forms/Select';
import { ADMIN, inputStyle, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import { LAUNCH, OFFER, countryLabel, deviceLabel, goalLabel, promoEligible } from '@/lib/formation/waitlist';

// Tarif dû selon la date d'inscription : -50 % pour les inscrits avant la fin de la promo de lancement.
const dueLabel = (createdAt: string | null) => (promoEligible(createdAt) ? `${LAUNCH.promo.priceLabel} (promo -${LAUNCH.promo.pct} %)` : OFFER.priceLabel);
import type { WaitlistRow } from '@/lib/formation/store';
import { removeWaitlistEntry, setWaitlistStatus } from './actions';

// Copie locale (store.ts est server-only).
const STATUS_OPTIONS = [
  { value: 'new', label: 'À contacter' },
  { value: 'contacted', label: 'Contacté' },
  { value: 'confirmed', label: 'Accès confirmé (payé)' },
  { value: 'declined', label: 'Pas intéressé' },
];
const STATUS_COLOR: Record<string, string> = { new: '#F59E0B', contacted: '#0EA5E9', confirmed: '#10B981', declined: '#94A3B8' };
const statusLabel = (s: string) => STATUS_OPTIONS.find(o => o.value === s)?.label ?? s;
const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

function csv(rows: WaitlistRow[]) {
  const head = ['Prénom', 'E-mail', 'WhatsApp', 'Pays', 'Objectif', 'Équipement', 'Statut', 'Tarif dû', 'Note', 'Source', 'Inscrit le', 'Mis à jour le'];
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = rows.map(r =>
    [r.firstName, r.email, r.whatsapp, countryLabel(r.country), goalLabel(r.goal), deviceLabel(r.device), statusLabel(r.status), dueLabel(r.createdAt), r.note, r.source ?? '', r.createdAt ?? '', r.updatedAt ?? '']
      .map(v => esc(String(v)))
      .join(';'),
  );
  return '﻿' + [head.map(esc).join(';'), ...lines].join('\n');
}

export default function FormationAdminClient({ initialRows, loadError }: { initialRows: WaitlistRow[]; loadError: string }) {
  const [rows, setRows] = useState(initialRows);
  const [selectedId, setSelectedId] = useState<string | null>(initialRows[0]?.id ?? null);
  const [status, setStatus] = useState('ALL');
  const [q, setQ] = useState('');
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [pending, start] = useTransition();
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  const showToast = (kind: 'success' | 'error', message: string) => {
    setToast({ kind, message });
    setTimeout(() => setToast(null), 3200);
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(r => (status === 'ALL' || r.status === status) && (!needle || `${r.firstName} ${r.email} ${r.whatsapp} ${countryLabel(r.country)}`.toLowerCase().includes(needle)));
  }, [rows, status, q]);
  const selected = rows.find(r => r.id === selectedId) ?? null;

  const changeStatus = (row: WaitlistRow, next: string, note?: string) =>
    start(async () => {
      const res = await setWaitlistStatus(row.id, next, note);
      if (!res.ok) return showToast('error', res.error ?? 'Erreur.');
      setRows(rs => rs.map(r => (r.id === row.id ? { ...r, status: next as WaitlistRow['status'], ...(note !== undefined && { note }) } : r)));
      showToast('success', 'Fiche mise à jour.');
    });

  const remove = (row: WaitlistRow) => {
    if (!confirm(`Supprimer définitivement la fiche de ${row.firstName} (${row.email}) ?`)) return;
    start(async () => {
      const res = await removeWaitlistEntry(row.id);
      if (!res.ok) return showToast('error', res.error ?? 'Erreur.');
      setRows(rs => rs.filter(r => r.id !== row.id));
      setSelectedId(null);
      showToast('success', 'Fiche supprimée.');
    });
  };

  const exportCsv = () => {
    const blob = new Blob([csv(filtered)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ia-leverage-inscrits-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: ADMIN.surface, fontFamily: 'var(--font-sans-loaded), sans-serif', color: ADMIN.ink }}>
      <aside style={{ width: 480, flexShrink: 0, background: '#fff', borderRight: `1px solid ${ADMIN.border}`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${ADMIN.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link href="/admin" aria-label="Retour" style={{ color: ADMIN.muted, display: 'flex' }}><ArrowLeft size={18} /></Link>
          <Users size={20} color={ADMIN.primary} />
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 800 }}>IA LEVERAGE — liste d’attente</h1>
            <p style={{ fontSize: 12, color: ADMIN.muted }}>Privée · {rows.length} fiche{rows.length > 1 ? 's' : ''} · {rows.filter(r => r.status === 'confirmed').length} accès confirmé{rows.filter(r => r.status === 'confirmed').length > 1 ? 's' : ''}</p>
          </div>
        </div>
        <div style={{ padding: '16px 24px', borderBottom: `1px solid ${ADMIN.border}`, display: 'grid', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} color={ADMIN.faint} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher (nom, e-mail, numéro, pays)" style={{ ...inputStyle, paddingLeft: 36 }} />
          </div>
          <Select options={[{ value: 'ALL', label: 'Tous les statuts' }, ...STATUS_OPTIONS]} value={status} onChange={setStatus} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loadError && <p style={{ margin: 24, color: '#DC2626', fontSize: 13 }}>{loadError}</p>}
          {!loadError && filtered.length === 0 && <p style={{ margin: 24, color: ADMIN.muted, fontSize: 13 }}>Aucune inscription pour ce filtre.</p>}
          {filtered.map(r => (
            <button key={r.id} onClick={() => setSelectedId(r.id)} style={{ width: '100%', textAlign: 'left', padding: '14px 24px', border: 'none', borderBottom: `1px solid ${ADMIN.border}`, background: r.id === selectedId ? '#F5F3FF' : '#fff', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: STATUS_COLOR[r.status], flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 14, fontWeight: 700, color: ADMIN.ink }}>{r.firstName}</span>
                <span style={{ display: 'block', fontSize: 12, color: ADMIN.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.email} · {countryLabel(r.country)}</span>
              </span>
              <span style={{ display: 'grid', justifyItems: 'end', gap: 3 }}>
                <span style={{ fontSize: 11, color: ADMIN.faint }}>{r.createdAt ? new Date(r.createdAt).toLocaleDateString('fr-FR') : ''}</span>
                {promoEligible(r.createdAt) && <span style={{ fontSize: 10, fontWeight: 800, color: '#E5132B', background: '#FDECEE', padding: '1px 6px', borderRadius: 6 }}>-{LAUNCH.promo.pct} %</span>}
              </span>
            </button>
          ))}
        </div>
        <div style={{ padding: 16, borderTop: `1px solid ${ADMIN.border}` }}>
          <button onClick={exportCsv} disabled={!filtered.length} style={{ ...primaryBtnStyle, opacity: filtered.length ? 1 : 0.5 }}>
            <Download size={16} /> Exporter en CSV ({filtered.length})
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: 'auto', padding: 40 }}>
        {!selected ? (
          <p style={{ color: ADMIN.muted, fontSize: 14 }}>Sélectionne une fiche.</p>
        ) : (
          <div style={{ maxWidth: 640, margin: '0 auto', background: '#fff', borderRadius: 16, boxShadow: '0 10px 40px rgba(15,23,42,0.08)', padding: 32 }}>
            <p style={sectionTitle}>Fiche inscrit</p>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{selected.firstName}</h2>
            <p style={{ fontSize: 13, color: ADMIN.muted, marginBottom: 24 }}>
              Inscrit le {fmtDate(selected.createdAt)}{selected.submissions > 1 ? ` · ${selected.submissions} envois (dernier : ${fmtDate(selected.updatedAt)})` : ''}
            </p>
            <dl style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 12, fontSize: 14, marginBottom: 24 }}>
              <dt style={{ color: ADMIN.muted }}>Tarif dû</dt><dd style={{ fontWeight: 700 }}>{dueLabel(selected.createdAt)}</dd>
              <dt style={{ color: ADMIN.muted }}>E-mail</dt><dd>{selected.email}</dd>
              <dt style={{ color: ADMIN.muted }}>WhatsApp</dt><dd>{selected.whatsapp}</dd>
              <dt style={{ color: ADMIN.muted }}>Pays</dt><dd>{countryLabel(selected.country)}</dd>
              <dt style={{ color: ADMIN.muted }}>Objectif</dt><dd>{goalLabel(selected.goal)}</dd>
              <dt style={{ color: ADMIN.muted }}>Équipement</dt><dd>{deviceLabel(selected.device)}</dd>
              <dt style={{ color: ADMIN.muted }}>Source</dt><dd>{selected.source || '—'}</dd>
            </dl>
            <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
              <a href={`https://wa.me/${selected.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Bonjour ${selected.firstName}, c’est Wilfried d’Ozirus, au sujet de ton inscription à IA LEVERAGE.`)}`} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', padding: '10px 16px', borderRadius: 10, background: '#10B981', color: '#fff', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>
                <MessageCircle size={15} /> Écrire sur WhatsApp
              </a>
              <a href={`mailto:${selected.email}?subject=${encodeURIComponent('IA LEVERAGE — ton inscription')}`} style={{ display: 'inline-flex', gap: 8, alignItems: 'center', padding: '10px 16px', borderRadius: 10, border: `1px solid ${ADMIN.border}`, color: ADMIN.ink, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>
                <Mail size={15} /> E-mail
              </a>
            </div>
            <label style={labelStyle}>Statut</label>
            <Select options={STATUS_OPTIONS} value={selected.status} onChange={v => changeStatus(selected, v)} disabled={pending} />
            <label style={{ ...labelStyle, marginTop: 16 }}>Note interne</label>
            <textarea
              value={noteDraft[selected.id] ?? selected.note}
              onChange={e => setNoteDraft(d => ({ ...d, [selected.id]: e.target.value }))}
              maxLength={500}
              rows={3}
              style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button disabled={pending} onClick={() => changeStatus(selected, selected.status, noteDraft[selected.id] ?? selected.note)} style={{ ...primaryBtnStyle, width: 'auto', padding: '10px 18px', fontSize: 13 }}>Enregistrer la note</button>
              <button disabled={pending} onClick={() => remove(selected)} style={{ marginLeft: 'auto', display: 'inline-flex', gap: 6, alignItems: 'center', padding: '10px 14px', borderRadius: 10, border: '1px solid #FECACA', background: '#fff', color: '#DC2626', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                <Trash2 size={14} /> Supprimer (demande RGPD)
              </button>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div role="status" style={{ position: 'fixed', bottom: 24, right: 24, padding: '12px 18px', borderRadius: 12, background: toast.kind === 'success' ? '#0F172A' : '#DC2626', color: '#fff', fontSize: 13, fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
