'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Send, CheckCircle, User, Briefcase, MessageSquare } from 'lucide-react';
import { track } from '@vercel/analytics';

const emptyForm = { name: '', email: '', company: '', message: undefined as string | undefined };

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Message proposé à l'ouverture (ex. freins cochés sur une page secteur), modifiable. */
  initialMessage?: string;
  diagnostic?: boolean;
}

export default function ContactModal({ isOpen, onClose, initialMessage, diagnostic }: ContactModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  // Le secteur peut changer entre deux ouvertures. Seule une saisie manuelle prime.
  const message = form.message ?? initialMessage ?? '';

  // Prevent scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      // Envoi par e-mail côté serveur (app/api/contact, lib/mailer.ts) : à Ozirus + accusé au visiteur.
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, message, page: window.location.href }),
      });
      if (!response.ok) throw new Error((await response.json().catch(() => ({})))?.error || 'Erreur lors de l\'envoi');

      setStatus('success');
      if (diagnostic) track('home_diagnostic_sent');
      setTimeout(() => {
        setForm(emptyForm);
        onClose();
        setStatus('idle');
      }, 3000);
    } catch (error) {
      console.error('Email send error:', error);
      setStatus('error');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div style={overlayStyle}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            role="dialog" aria-modal="true" aria-labelledby="contact-title" data-lenis-prevent
            style={modalStyle}
            onClick={e => e.stopPropagation()}
          >
            <button aria-label="Fermer" onClick={onClose} style={closeBtnStyle}>
              <X size={20} />
            </button>

            {status === 'success' ? (
              <div style={successContainerStyle}>
                <div style={successIconStyle}>
                  <CheckCircle size={40} color="#22C55E" />
                </div>
                <h2 id="contact-title" style={titleStyle}>Demande envoyée</h2>
                <p style={subtitleStyle}>
                  Merci {form.name.split(' ')[0]}, nous avons bien reçu votre demande. 
                  L’équipe Ozirus vous répondra sous 24h à l’adresse {form.email}.
                </p>
                <button aria-label="Fermer" onClick={onClose} style={primaryBtnStyle}>Fermer</button>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 24 }}>
                  <h2 id="contact-title" style={titleStyle}>{diagnostic ? 'Votre diagnostic gratuit' : 'Parlons de votre projet'}</h2>
                  <p style={subtitleStyle}>
                    {diagnostic ? '30 minutes avec Wilfried Fotie pour choisir une tâche à automatiser et estimer son coût. Nous vous recontactons par e-mail pour fixer le rendez-vous.' : 'Décrivez-nous votre besoin. Nous reviendrons vers vous avec une approche sur mesure.'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} style={formStyle}>
                  <div style={inputGroupStyle}>
                    <label htmlFor="contact-name" style={labelStyle}><User size={14} /> {diagnostic ? 'Prénom' : 'Nom complet'}</label>
                    <input
                      type="text"
                      required
                      placeholder="Jean Kamdem"
                      id="contact-name"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      style={inputStyle}
                    />
                  </div>

                  <div style={inputGroupStyle}>
                    <label htmlFor="contact-email" style={labelStyle}><Mail size={14} /> {diagnostic ? 'E-mail' : 'Email professionnel'}</label>
                    <input
                      type="email"
                      required
                      placeholder="jean@entreprise.cm"
                      id="contact-email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      style={inputStyle}
                    />
                  </div>

                  {!diagnostic && <div style={inputGroupStyle}>
                    <label htmlFor="contact-company" style={labelStyle}><Briefcase size={14} /> Entreprise</label>
                    <input
                      type="text"
                      placeholder="Nom de votre structure"
                      id="contact-company"
                      value={form.company}
                      onChange={e => setForm({ ...form, company: e.target.value })}
                      style={inputStyle}
                    />
                  </div>}

                  <div style={inputGroupStyle}>
                    <label htmlFor="contact-message" style={labelStyle}><MessageSquare size={14} /> {diagnostic ? 'Votre besoin' : 'Votre message'}</label>
                    <textarea
                      required
                      rows={diagnostic ? 3 : 4}
                      placeholder={diagnostic ? "Ex. Je voudrais relancer les devis sans réponse." : "Comment pouvons-nous vous aider ?"}
                      id="contact-message"
                      value={message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      style={{ ...inputStyle, resize: 'none' }}
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={status === 'sending'}
                    style={{ ...primaryBtnStyle, marginTop: 8, opacity: status === 'sending' ? 0.7 : 1 }}
                  >
                    {status === 'sending' ? 'Envoi en cours...' : diagnostic ? 'Demander mon diagnostic' : 'Envoyer mon message'}
                    <Send size={18} style={{ marginLeft: 8 }} />
                  </button>

                  {status === 'error' && (
                    <p style={{ color: '#EF4444', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                      Une erreur est survenue. Veuillez réessayer ou nous contacter à wilfried@ozirus.agency
                    </p>
                  )}
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(15, 23, 42, 0.8)',
  backdropFilter: 'blur(8px)',
  zIndex: 1000,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
};

const modalStyle: React.CSSProperties = {
  background: '#FFF',
  width: '100%',
  maxWidth: 480,
  borderRadius: 24,
  padding: 'clamp(22px, 5vw, 40px)',
  maxHeight: 'calc(100dvh - 40px)',
  overflowY: 'auto',
  position: 'relative',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
};

const closeBtnStyle: React.CSSProperties = {
  position: 'absolute',
  top: 24,
  right: 24,
  background: '#F1F5F9',
  border: 'none',
  width: 36,
  height: 36,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  color: '#64748B',
  transition: 'all 0.2s',
};

const titleStyle: React.CSSProperties = {
  fontSize: 24,
  fontWeight: 800,
  color: '#0F172A',
  fontFamily: 'var(--font-display-loaded), Clash Display, sans-serif',
  marginBottom: 8,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#64748B',
  lineHeight: 1.6,
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const inputGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#475569',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const inputStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  border: '1.5px solid #E2E8F0',
  fontSize: 14,
  outline: 'none',
  transition: 'border-color 0.2s',
};

const primaryBtnStyle: React.CSSProperties = {
  background: '#7967FF',
  color: '#FFF',
  border: 'none',
  padding: '14px 24px',
  borderRadius: 12,
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s',
  boxShadow: '0 10px 15px -3px rgba(121, 103, 255, 0.3)',
};

const successContainerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '20px 0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 16,
};

const successIconStyle: React.CSSProperties = {
  width: 80,
  height: 80,
  borderRadius: '50%',
  background: '#F0FDF4',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 8,
};
