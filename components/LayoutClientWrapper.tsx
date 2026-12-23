'use client';

import React, { useState } from 'react';
import { useSelectedLayoutSegment } from 'next/navigation';
import { Analytics } from "@vercel/analytics/next"
import GlobalLoader from '@/components/GlobalLoader';
import SharedNav from '@/components/SharedNav';
import ContactModal from '@/components/ContactModal';
import CookieConsent from '@/components/CookieConsent';
import { CONSENT_EVENT, analyticsAllowed } from '@/lib/consent';

export default function LayoutClientWrapper({ children }: { children: React.ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState<string | undefined>();
  // Pas de loader plein écran sur les pages /book/* (intégrées en iframe), ni sur la landing /mvp :
  // son hero est rendu côté serveur et s'anime en CSS, le loader ne ferait que le masquer.
  const segment = useSelectedLayoutSegment();
  const noLoader = segment === 'book' || segment === 'mvp' || segment === 'partners' || segment === 'secteurs' || segment === 'architecture-cognitive';
  // Bandeau cookies sur les pages publiques ; pas dans le backoffice ni dans le widget de réservation en iframe.
  const noConsentBanner = segment === 'admin' || segment === 'book' || segment === 'login' || segment === 'dev';
  // Mesure d'audience (Vercel Analytics) chargée seulement après consentement ; beforeSend relit le choix
  // à chaque envoi, donc un retrait coupe l'envoi immédiatement, sans recharger la page.
  const [analyticsOn, setAnalyticsOn] = useState(false);
  React.useEffect(() => {
    setAnalyticsOn(analyticsAllowed());
    const sync = () => setAnalyticsOn(analyticsAllowed());
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  React.useEffect(() => {
    // detail.message (facultatif) : message pré-rempli, ex. freins cochés sur une page secteur.
    const openContactModal = (e: Event) => {
      setModalMessage((e as CustomEvent<{ message?: string } | null>).detail?.message);
      setIsModalOpen(true);
    };

    window.addEventListener('ozirus:open-contact-modal', openContactModal);
    return () => window.removeEventListener('ozirus:open-contact-modal', openContactModal);
  }, []);

  return (
    <>
      {!noLoader && <GlobalLoader />}
      {analyticsOn && <Analytics beforeSend={event => (analyticsAllowed() ? event : null)} />}
      {!noConsentBanner && <CookieConsent />}
      <SharedNav onContactClick={() => setIsModalOpen(true)} />
      {children}
      <ContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialMessage={modalMessage} />
    </>
  );
}
