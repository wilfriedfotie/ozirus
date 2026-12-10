'use client';

// Ouvre la modale de contact du site (ContactModal, montée par LayoutClientWrapper), comme le
// bouton « Diagnostic gratuit » du header de la home.
export default function ContactButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent('ozirus:open-contact-modal'))}>
      {children}
    </button>
  );
}
