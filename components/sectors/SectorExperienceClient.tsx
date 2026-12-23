'use client';

/**
 * Page secteur (/secteurs/[slug]) dans la DA de la home : hero gris + schéma du système en 4 temps (HeroSchema),
 * freins (ce qui coûte le plus cher) avant l'exemple, Avant / Après (page sombre), schéma du flux en
 * 4 étapes, cas d'usage, déploiement, FAQ, secteurs liés, CTA sur fond primaire.
 * La couleur du secteur (`accent`) ne sert qu'au repère (point, voile de la photo) ;
 * l'action reste en #7967FF.
 *
 * Deux expériences selon la région du visiteur (useDetectedRegion, même détection que la devise) :
 * Afrique = récit WhatsApp (WhatsAppStory, Mobile Money, FCFA, CTA WhatsApp) ; ailleurs = récap du
 * matin d'Ozia (OziaRecap, e-mail/site/téléphone/carte, euros, CTA appel) et contenu commun passé par
 * localizeSector. La page reste invisible le temps de la détection (instantanée une fois mémorisée).
 *
 * Leviers de Cialdini (données réelles dans lib/sectors/proof.ts) : réciprocité (diagnostic qui laisse un plan),
 * engagement (freins à cocher, repris dans le message du CTA), preuve sociale + autorité (projets Ozirus réels,
 * équipe), sympathie + unité (les personnes, identité partagée), rareté honnête (capacité de démarrage).
 */
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays, Check, ChevronDown, MessageCircle, Plus } from 'lucide-react';
import type { SectorExperience } from '@/lib/sectors';
import { WA_STORIES } from '@/lib/sectors/whatsapp';
import { OPS_STORIES } from '@/lib/sectors/ozia';
import { localizeSector } from '@/lib/sectors/localize';
import { PERSUASION_COPY, TEAM, projectsFor } from '@/lib/sectors/proof';
import { useDetectedRegion } from '@/lib/currency';
import WhatsAppStory from './WhatsAppStory';
import OziaRecap from './OziaRecap';
import BeforeAfterShowcase from './BeforeAfterShowcase';
import AiArchitectureDiagram from './AiArchitectureDiagram';
import HeroSchema from './HeroSchema';
import SectorCard, { toCardData } from './SectorCard';
import s from './sectorExperience.module.css';

const EASE = [0.22, 1, 0.36, 1] as const;
const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, delay, ease: EASE },
});

/* Sommaire collant : le visiteur voit d'un coup d'œil ce que contient la page et saute à ce qui l'intéresse. */
const TOC: [string, string][] = [
  ['freins', 'Vos freins'],
  ['histoire', 'L’exemple'],
  ['avant-apres', 'Avant / après'],
  ['schema-ia', 'Comment ça marche'],
  ['projets', 'Nos projets'],
  ['cas-usage', 'Par où commencer'],
  ['deploiement', 'Mise en place'],
  ['faq', 'Questions'],
];

function Toc() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const els = TOC.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);
  return (
    <nav className={s.toc} aria-label="Sommaire de la page">
      <div className={s.tocInner}>
        {TOC.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>{label}</a>
        ))}
      </div>
    </nav>
  );
}

/** Détail repliable : le texte reste dans le HTML (référencement, moteurs IA), l'œil ne lit que l'essentiel. */
function More({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className={s.more}>
      <summary>{label} <ChevronDown size={14} aria-hidden /></summary>
      {children}
    </details>
  );
}

const openContactModal = (message?: string) =>
  window.dispatchEvent(new CustomEvent('ozirus:open-contact-modal', { detail: message ? { message } : null }));

export default function SectorExperienceClient({
  sector: source,
  relatedSectors: sourceRelated,
}: {
  sector: SectorExperience;
  relatedSectors: SectorExperience[];
}) {
  const [openFaq, setOpenFaq] = useState(0);
  // Engagement : le visiteur coche les freins qu'il vit ; ils sont repris dans le message du CTA.
  const [picked, setPicked] = useState<string[]>([]);
  const { region, ready } = useDetectedRegion();
  const africa = region === 'africa';
  const sector = useMemo(() => (africa ? source : localizeSector(source)), [africa, source]);
  const relatedSectors = useMemo(() => (africa ? sourceRelated : sourceRelated.map(localizeSector)), [africa, sourceRelated]);
  const story = africa ? WA_STORIES[sector.slug] : undefined;
  const ops = africa ? undefined : OPS_STORIES[sector.slug];
  const projects = projectsFor(sector.slug, region);
  const copy = PERSUASION_COPY[region];
  const pickedTitles = sector.bottlenecks.filter(b => picked.includes(b.id)).map(b => b.title);
  const togglePick = (id: string) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));
  const intro = `Bonjour Ozirus, je travaille dans le secteur « ${sector.name} » et j’aimerais parler d’un projet IA.`;
  const message = pickedTitles.length
    ? `${intro}\nCe qui me concerne :\n${pickedTitles.map(t => `- ${t}`).join('\n')}`
    : intro;
  const whatsappHref = `https://wa.me/237694086571?text=${encodeURIComponent(message)}`;
  const book = () => openContactModal(pickedTitles.length ? message : undefined);

  return (
    <article
      className={s.page}
      data-region={region}
      style={{ ['--sec-accent' as string]: sector.accent, opacity: ready ? 1 : 0, transition: 'opacity .25s ease' }}
    >
      {/* ══ Hero ══ */}
      <header className={s.hero}>
        <div className={s.container}>
          <nav className={s.crumbs} aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            <span aria-hidden>/</span>
            <Link href="/secteurs">Secteurs</Link>
            <span aria-hidden>/</span>
            <span aria-current="page">{sector.name}</span>
          </nav>

          <div className={s.heroTop}>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
              <h1 className={s.h1}>{sector.hero.headline}</h1>
            </motion.div>
            <motion.div className={s.heroSide} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE }}>
              <p className={s.lead}>{sector.hero.subheadline}</p>
              <div className={s.actions}>
                {africa ? (
                  <>
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${s.btn} ${s.btnPrimary}`}>
                      <MessageCircle size={16} /> Nous écrire sur WhatsApp
                    </a>
                    <button type="button" onClick={book} className={`${s.btn} ${s.btnLight}`}>
                      Être rappelé
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={book} className={`${s.btn} ${s.btnPrimary}`}>
                      <CalendarDays size={16} /> Réserver un appel de 30 min
                    </button>
                    <a href="#histoire" className={`${s.btn} ${s.btnLight}`}>
                      Voir l’exemple
                    </a>
                  </>
                )}
              </div>
            </motion.div>
          </div>

          <HeroSchema slug={sector.slug} steps={sector.architecture.steps} metrics={sector.hero.keyMetrics} />

          {projects.length > 0 && (
            <p className={s.heroProof}>
              Déjà construit par Ozirus : {projects.map(p => p.name).join(', ')}.{' '}
              <a href="#projets">Voir les projets</a>
            </p>
          )}
        </div>
      </header>

      <Toc />

      {/* ══ Freins ══ */}
      <section id="freins" className={`${s.section} ${s.bgWhite}`}>
        <div className={s.container}>
          <motion.div {...reveal()} className={s.head}>
            <h2 className={s.h2}>Ce qui vous coûte le plus aujourd’hui</h2>
            <p className={s.lead}>Les freins que l’on retrouve chez presque tous les dirigeants du secteur. Cochez ceux que vous vivez : on partira de là.</p>
          </motion.div>
          <ol className={s.pains}>
            {sector.bottlenecks.map((b, i) => {
              const on = picked.includes(b.id);
              return (
              <motion.li key={b.id} {...reveal(i * 0.05)} className={s.pain} data-on={on || undefined}>
                <div className={s.painTop}>
                  <button type="button" className={s.pick} aria-pressed={on} onClick={() => togglePick(b.id)}>
                    <span className={s.pickBox} aria-hidden>{on ? <Check size={14} strokeWidth={3} /> : String(i + 1).padStart(2, '0')}</span>
                    <span className={s.pickLabel}>{on ? 'Ça me concerne' : 'Je vis ça'}</span>
                    <span className={s.srOnly}> : {b.title}</span>
                  </button>
                  <span className={s.rowTag}>{b.tag}</span>
                </div>
                <h3 className={s.rowTitle}>{b.title}</h3>
                <div className={s.painCost}>
                  <span>Ce que ça coûte</span>
                  {b.hiddenCost}
                </div>
                <More label="Comment ça se manifeste">
                  <p className={s.rowText}>{b.symptom}</p>
                </More>
              </motion.li>
              );
            })}
          </ol>
          <div className={s.pickBar} aria-live="polite">
            {pickedTitles.length === 0 ? (
              <p>Aucun frein coché pour l’instant.</p>
            ) : (
              <>
                <p>
                  <strong>
                    {pickedTitles.length} frein{pickedTitles.length > 1 ? 's' : ''} sur {sector.bottlenecks.length} vous concerne{pickedTitles.length > 1 ? 'nt' : ''}.
                  </strong>{' '}
                  Ce sont eux qu’on traite en premier pendant le diagnostic.
                </p>
                {africa ? (
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${s.btn} ${s.btnPrimary}`}>
                    <MessageCircle size={16} /> Les envoyer sur WhatsApp
                  </a>
                ) : (
                  <button type="button" onClick={book} className={`${s.btn} ${s.btnPrimary}`}>
                    <CalendarDays size={16} /> En parler 30 min
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ══ L'histoire (WhatsApp) ══ */}
      {story && (
        <section id="histoire" className={`${s.section} ${s.bgWhite}`} style={{ paddingTop: 0 }}>
          <div className={s.container}>
            <div className={s.storyGrid}>
            <div>
            <motion.div {...reveal()} className={s.story}>
              <p className={s.storyWho}>{story.who}<span className={s.storyKind}>Scénario type</span></p>
              <p className={s.summary}>
                <strong>{story.scene}</strong> L’assistant IA répond sur WhatsApp, à sa place.
              </p>
              <p className={s.storyOutcome}>
                <span>Résultat</span> {story.outcome}
              </p>
            </motion.div>

            <div className={s.waFeatures}>
              {story.features.map((f, i) => (
                <motion.div key={f.title} {...reveal(i * 0.06)} className={s.waFeature}>
                  <span className={s.rowN}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 className={s.caseTitle}>{f.title}</h3>
                  <p className={s.caseHow}>{f.text}</p>
                </motion.div>
              ))}
            </div>
            <p className={s.stack}>
              Les outils que vos clients utilisent déjà : <strong>WhatsApp Business</strong> · <strong>Orange Money</strong> · <strong>MTN MoMo</strong> · <strong>Wave</strong> · Facebook et Instagram. Pas d’appli à installer.
            </p>
            </div>
            <motion.div {...reveal(0.1)} className={s.heroPhoto}>
              <img src={sector.heroImage} alt={sector.seo.ogAlt} loading="lazy" />
              <div className={s.heroPhone}>
                <WhatsAppStory story={story} scale={1.05} />
              </div>
            </motion.div>
          </div>
          </div>
        </section>
      )}

      {/* ══ L'histoire (récap Ozia, hors Afrique) ══ */}
      {ops && (
        <section id="histoire" className={`${s.section} ${s.bgWhite}`} style={{ paddingTop: 0 }}>
          <div className={s.container}>
            <div className={s.storyGrid}>
            <div>
            <motion.div {...reveal()} className={s.story}>
              <p className={`${s.storyWho} ${s.storyWhoOzia}`}>{ops.who}<span className={s.storyKind}>Scénario type</span></p>
              <p className={s.summary}>
                <strong>{ops.scene}</strong> Ozia a déjà traité ce qui est arrivé et ne lui laisse que ce qui demande sa décision.
              </p>
              <p className={s.storyOutcome}>
                <span>Résultat</span> {ops.outcome}
              </p>
            </motion.div>

            <div className={s.waFeatures}>
              {ops.features.map((f, i) => (
                <motion.div key={f.title} {...reveal(i * 0.06)} className={s.waFeature}>
                  <span className={s.rowN}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 className={s.caseTitle}>{f.title}</h3>
                  <p className={s.caseHow}>{f.text}</p>
                </motion.div>
              ))}
            </div>
            <p className={s.stack}>
              Ozia se branche sur ce que vous utilisez déjà :{' '}
              {ops.tools.map((t, i) => (
                <span key={t}>{i > 0 && ' · '}<strong>{t}</strong></span>
              ))}
              . Rien ne change pour vos clients, et chaque décision sensible vous revient.
            </p>
            </div>
            <motion.div {...reveal(0.1)} className={s.heroPhoto}>
              <img src={sector.heroImage} alt={sector.seo.ogAlt} loading="lazy" />
              <div className={s.heroRecap}>
                <OziaRecap key={sector.slug} story={ops} />
              </div>
            </motion.div>
          </div>
          </div>
        </section>
      )}

      <BeforeAfterShowcase
        subtitle={sector.beforeAfter.subtitle}
        timeline={sector.beforeAfter.timeline}
        comparisonTable={sector.beforeAfter.comparisonTable}
        afterLabel={africa ? 'Sur WhatsApp, avec l’IA' : 'Avec Ozia'}
      />

      <AiArchitectureDiagram
        title={africa ? 'Derrière chaque message' : 'Derrière chaque demande'}
        subtitle={sector.architecture.subtitle}
        steps={sector.architecture.steps}
      />

      {/* ══ Projets réels + équipe (preuve sociale, autorité, sympathie, unité) ══ */}
      <section id="projets" className={`${s.section} ${s.bgWhite}`}>
        <div className={s.container}>
          <motion.div {...reveal()} className={s.head}>
            <h2 className={s.h2}>Déjà construit par Ozirus</h2>
            <p className={s.lead}>Des projets réels, livrés ou en cours, avec ce qu’ils font concrètement. Pas de témoignage inventé.</p>
          </motion.div>
          <div className={s.cases}>
            {projects.map((p, i) => (
              <motion.div key={p.id} {...reveal(i * 0.06)} className={`${s.case} ${s.project}`}>
                <span className={s.caseTime}>{p.field}</span>
                <h3 className={s.caseTitle}>{p.name}</h3>
                <p className={s.caseHow}>{p.text}</p>
                <div className={s.caseTools}>{p.status}{p.site && <>{' · '}<a href={`https://${p.site}`} target="_blank" rel="noopener noreferrer" aria-label={`Voir le site de ${p.name} (${p.site})`}>{p.site}</a></>}</div>
              </motion.div>
            ))}
          </div>

          <div className={s.team}>
            <motion.div {...reveal()} className={s.teamIntro}>
              <h3 className={s.teamTitle}>Les personnes qui construisent</h3>
              <p>{copy.unity}</p>
            </motion.div>
            <ul className={s.teamList}>
              {TEAM.map((m, i) => (
                <motion.li key={m.name} {...reveal(i * 0.05)}>
                  <span className={s.teamMono} aria-hidden>{m.name.split(' ').map(w => w[0]).join('')}</span>
                  <div>
                    <p className={s.teamName}>{m.name} <span>{m.role}</span></p>
                    <p className={s.teamProof}>{m.proof}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ══ Cas d'usage ══ */}
      <section id="cas-usage" className={`${s.section} ${s.bgGrey}`}>
        <div className={s.container}>
          <motion.div {...reveal()} className={s.head}>
            <h2 className={s.h2}>Par où commencer</h2>
            <p className={s.lead}>Trois chantiers, déployables un par un sur vos outils actuels, sans arrêter l’activité.</p>
          </motion.div>
          <div className={s.cases}>
            {sector.useCases.map((uc, i) => (
              <motion.div key={uc.title} {...reveal(i * 0.06)} className={s.case}>
                <div className={s.caseBig}>
                  <span className={s.caseBigN}>{uc.deploymentTime}</span>
                  <span className={s.caseBigL}>pour être en place</span>
                </div>
                <h3 className={s.caseTitle}>{uc.title}</h3>
                <p className={s.casePain}>{uc.painSolved}</p>
                <More label="Comment ça marche">
                  <p className={s.caseHow}>{uc.howItWorks}</p>
                </More>
                <div className={s.chips}>{uc.tools.map(t => <span key={t}>{t}</span>)}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ Déploiement ══ */}
      <section id="deploiement" className={`${s.section} ${s.bgWhite}`}>
        <div className={s.container}>
          <motion.div {...reveal()} className={s.head}>
            <h2 className={s.h2}>Comment on le met en place</h2>
            <p className={s.lead}>Quatre étapes, des résultats visibles dès les premières semaines, vos équipes gardent la main.</p>
          </motion.div>
          <ol className={s.steps}>
            {sector.roadmap.map((r, i) => (
              <motion.li key={r.step} {...reveal(i * 0.06)}>
                <div className={s.stepDot}>{r.step}</div>
                <h3 className={s.stepTitle}>{r.title}</h3>
                <p className={s.stepText}>{r.detail}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ══ FAQ ══ */}
      <section id="faq" className={`${s.section} ${s.bgGrey}`}>
        <div className={`${s.container} ${s.faqGrid}`}>
          <motion.div {...reveal()}>
            <h2 className={s.h2}>Les questions qu’on nous pose</h2>
            <p className={s.lead}>{sector.seo.geoSummary}</p>
          </motion.div>
          <ul className={s.faq}>
            {sector.faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <li key={f.q}>
                  <button type="button" className={s.faqBtn} aria-expanded={open} onClick={() => setOpenFaq(open ? -1 : i)}>
                    <span>{f.q}</span>
                    <Plus size={18} className={s.faqIcon} />
                  </button>
                  {/* réponse toujours dans le DOM (SEO), masquée visuellement */}
                  <p className={s.faqA} hidden={!open}>{f.a}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ══ Autres secteurs ══ */}
      {relatedSectors.length > 0 && (
        <section className={`${s.section} ${s.bgWhite}`}>
          <div className={s.container}>
            <div className={s.head}>
              <h2 className={s.h2}>Secteurs voisins</h2>
              <Link href="/secteurs" className={`${s.btn} ${s.btnLight}`}>
                Tous les secteurs <ArrowRight size={14} />
              </Link>
            </div>
            <div className={s.related}>
              {relatedSectors.map(rel => <SectorCard key={rel.slug} sector={toCardData(rel)} />)}
            </div>
          </div>
        </section>
      )}

      {/* ══ CTA ══ */}
      <section className={`${s.section} ${s.bgPrimary}`}>
        <div className={`${s.container} ${s.cta}`}>
          <div>
            <h2 className={s.h2}>On regarde votre cas&nbsp;?</h2>
            <p className={s.ctaGift}>{copy.gift}</p>
            {pickedTitles.length > 0 && (
              <p className={s.ctaPicked}>
                On part de ce que vous avez coché : {pickedTitles.join(' · ')}.
              </p>
            )}
          </div>
          {africa ? (
            <div>
              <p>Écrivez-nous sur WhatsApp, comme vos clients vous écrivent. {copy.scarcity}</p>
              <div className={s.actions}>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${s.btn} ${s.btnWhite}`}>
                  <MessageCircle size={16} /> Écrire sur WhatsApp
                </a>
                <button type="button" onClick={book} className={`${s.btn} ${s.btnGhost}`}>
                  Être rappelé
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p>30 minutes en visio, à partir de votre matinée type. {copy.scarcity}</p>
              <div className={s.actions}>
                {/* hors Afrique : un seul canal, le formulaire de contact */}
                <button type="button" onClick={book} className={`${s.btn} ${s.btnWhite}`}>
                  <CalendarDays size={16} /> Réserver un appel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </article>
  );
}
