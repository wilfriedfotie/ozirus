'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Link2,
  Plus,
  Power,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { ADMIN, inputStyle, labelStyle, primaryBtnStyle, sectionTitle } from '@/lib/adminUi';
import { DISPLAY } from './theme';
import { isReadyToCall } from '@/lib/partners/dedupe';
import type { PartnerLead, PartnerSetter } from '@/lib/partners/types';

interface Props {
  setters: PartnerSetter[];
  leads: PartnerLead[];
  onCreateSetter: (input: Omit<PartnerSetter, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateSetter: (id: string, patch: Partial<PartnerSetter>) => Promise<void>;
  onDeleteSetter: (id: string) => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

function generatePin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function SettersManager({
  setters,
  leads,
  onCreateSetter,
  onUpdateSetter,
  onDeleteSetter,
  onToast,
}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState(generatePin());
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const statsBySetter = useMemo(() => {
    const map = new Map<
      string,
      { total: number; emailsSent: number; readyToCall: number; callsMade: number; meetings: number }
    >();
    for (const s of setters) {
      map.set(s.id, { total: 0, emailsSent: 0, readyToCall: 0, callsMade: 0, meetings: 0 });
    }
    for (const lead of leads) {
      if (!lead.assignedSetterId) continue;
      const st = map.get(lead.assignedSetterId);
      if (!st) continue;
      st.total++;
      if (lead.emailStatus === 'sent' || lead.emailStatus === 'replied') st.emailsSent++;
      if (isReadyToCall(lead)) st.readyToCall++;
      if ((lead.callAttempts || 0) > 0) st.callsMade++;
      if (lead.callStatus === 'meeting_booked') st.meetings++;
    }
    return map;
  }, [setters, leads]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPin = pin.trim();
    if (!cleanName || !cleanEmail || !cleanPin) {
      onToast('error', 'Nom, email et code PIN requis.');
      return;
    }
    if (setters.some((s) => s.email.toLowerCase() === cleanEmail)) {
      onToast('error', 'Un setter existe déjà avec cet email.');
      return;
    }
    setCreating(true);
    try {
      await onCreateSetter({
        name: cleanName,
        firstName: cleanName.split(/\s+/)[0] || cleanName,
        email: cleanEmail,
        pin: cleanPin,
        active: true,
      });
      setName('');
      setEmail('');
      setPin(generatePin());
      onToast('success', `Setter ${cleanName} ajouté !`);
    } finally {
      setCreating(false);
    }
  };

  const copyMagicLink = async (setter: PartnerSetter) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://partners.ozirus.agency';
    const path = typeof window !== 'undefined' && window.location.hostname.startsWith('partners.') ? '' : '/partners';
    const url = `${origin}${path}?setter=${encodeURIComponent(setter.email)}&pin=${encodeURIComponent(setter.pin)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(setter.id);
      onToast('info', `Lien d'accès direct copié pour ${setter.name}.`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onToast('error', 'Impossible de copier le lien.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Formulaire création setter */}
      <form
        onSubmit={handleAdd}
        style={{
          background: '#FFF',
          border: `1px solid ${ADMIN.border}`,
          borderRadius: 16,
          padding: 22,
        }}
      >
        <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', gap: 6 }}>
          <UserPlus size={13} /> Ajouter un setter
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div>
            <label style={labelStyle}>Prénom &amp; Nom</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Lucas Martin"
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Email (sert d&apos;identifiant + reply-to)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="lucas@ozirus.agency"
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Code d&apos;accès (PIN)</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={inputStyle}
                required
              />
              <button
                type="button"
                onClick={() => setPin(generatePin())}
                title="Générer un nouveau code"
                style={{
                  padding: '0 12px',
                  borderRadius: 10,
                  border: `1px solid ${ADMIN.border}`,
                  background: ADMIN.surface,
                  cursor: 'pointer',
                  color: ADMIN.muted,
                }}
              >
                <KeyRound size={15} />
              </button>
            </div>
          </div>
          <div>
            <button type="submit" disabled={creating} style={primaryBtnStyle}>
              <Plus size={15} /> {creating ? 'Ajout...' : 'Ajouter le setter'}
            </button>
          </div>
        </div>
      </form>

      {/* Liste des setters & stats */}
      <div
        style={{
          background: '#FFF',
          border: `1px solid ${ADMIN.border}`,
          borderRadius: 16,
          padding: 22,
        }}
      >
        <div style={sectionTitle}>Équipe Setters ({setters.length})</div>

        {setters.length === 0 ? (
          <div style={{ padding: 28, textAlign: 'center', color: ADMIN.muted, fontSize: 13 }}>
            Aucun setter créé pour le moment. Ajoutez votre premier setter ci-dessus pour lui attribuer des lots de contacts.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
            {setters.map((s) => {
              const st = statsBySetter.get(s.id) || {
                total: 0,
                emailsSent: 0,
                readyToCall: 0,
                callsMade: 0,
                meetings: 0,
              };
              const conv = st.emailsSent > 0 ? Math.round((st.meetings / st.emailsSent) * 100) : 0;

              return (
                <div
                  key={s.id}
                  style={{
                    border: `1px solid ${s.active ? ADMIN.border : '#F1F5F9'}`,
                    borderRadius: 14,
                    padding: 16,
                    background: s.active ? '#FFF' : '#F8FAFC',
                    opacity: s.active ? 1 : 0.72,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: ADMIN.ink }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: ADMIN.muted }}>{s.email}</div>
                      <div style={{ fontSize: 11, color: ADMIN.faint, marginTop: 4 }}>
                        Code PIN : <strong style={{ color: ADMIN.ink, fontFamily: 'monospace' }}>{s.pin}</strong>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: s.active ? '#DCFCE7' : '#E2E8F0',
                        color: s.active ? '#15803D' : '#64748B',
                      }}
                    >
                      {s.active ? 'ACTIF' : 'INACTIF'}
                    </span>
                  </div>

                  {/* Stats du setter */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    <div style={{ background: ADMIN.surface, padding: '8px 6px', borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, fontFamily: DISPLAY, color: ADMIN.ink }}>{st.total}</div>
                      <div style={{ fontSize: 10, color: ADMIN.muted }}>Assignés</div>
                    </div>
                    <div style={{ background: ADMIN.surface, padding: '8px 6px', borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, fontFamily: DISPLAY, color: '#2563EB' }}>{st.emailsSent}</div>
                      <div style={{ fontSize: 10, color: ADMIN.muted }}>Mails</div>
                    </div>
                    <div style={{ background: ADMIN.surface, padding: '8px 6px', borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, fontFamily: DISPLAY, color: ADMIN.primary }}>{st.readyToCall}</div>
                      <div style={{ fontSize: 10, color: ADMIN.muted }}>À appeler</div>
                    </div>
                    <div style={{ background: ADMIN.surface, padding: '8px 6px', borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, fontFamily: DISPLAY, color: '#16A34A' }}>{st.meetings}</div>
                      <div style={{ fontSize: 10, color: ADMIN.muted }}>RDV ({conv}%)</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => copyMagicLink(s)}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: `1px solid ${ADMIN.border}`,
                        background: '#FFF',
                        color: ADMIN.ink,
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 5,
                      }}
                    >
                      {copiedId === s.id ? <Check size={13} color="#16A34A" /> : <Link2 size={13} />}
                      {copiedId === s.id ? 'Lien copié' : 'Copier lien d\'accès'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateSetter(s.id, { active: !s.active })}
                      title={s.active ? 'Désactiver' : 'Activer'}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: `1px solid ${ADMIN.border}`,
                        background: '#FFF',
                        color: ADMIN.muted,
                        cursor: 'pointer',
                      }}
                    >
                      <Power size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Supprimer le setter ${s.name} ? (Ses contacts resteront en base)`)) {
                          onDeleteSetter(s.id);
                        }
                      }}
                      title="Supprimer"
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #FECACA',
                        background: '#FEF2F2',
                        color: '#DC2626',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
