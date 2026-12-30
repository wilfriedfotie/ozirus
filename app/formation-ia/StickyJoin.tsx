'use client';

// Barre d'inscription collante sur mobile : masquée pendant le hero et quand le formulaire est à l'écran.
import { useEffect, useState } from 'react';

export default function StickyJoin() {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const hero = document.getElementById('top');
    const form = document.getElementById('inscription');
    if (!hero || !form || typeof IntersectionObserver === 'undefined') return;
    const seen = { hero: true, form: false };
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.target === hero) seen.hero = e.isIntersecting;
        if (e.target === form) seen.form = e.isIntersecting;
      }
      setHidden(seen.hero || seen.form);
    }, { threshold: 0.05 });
    io.observe(hero);
    io.observe(form);
    return () => io.disconnect();
  }, []);

  return (
    <div className="ial-sticky" data-hidden={hidden} aria-hidden={hidden}>
      <p><b>Inscription gratuite</b>Accès après paiement</p>
      <a href="#inscription" tabIndex={hidden ? -1 : 0}>Je m’inscris</a>
    </div>
  );
}
