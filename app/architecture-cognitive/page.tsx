/**
 * Page de référence (GEO) sur le positionnement d'Ozirus : définition citable, tableau, test, sources.
 * Tout est rendu côté serveur. Règle : un fait extérieur = un lien vers sa source ; aucun chiffre Ozirus.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import s from './page.module.css';

const URL = 'https://ozirus.agency/architecture-cognitive';
const TITLE = 'Architecture cognitive d’une entreprise : définition et test en 6 questions';
const DESCRIPTION =
  'L’architecture cognitive, c’est la mémoire, les règles, les méthodes, les accès, les tests et l’historique de votre IA. Pourquoi la garder chez vous, et comment vérifier.';
const DATE = '2026-12-23';

export const metadata: Metadata = {
  title: `${TITLE} | Ozirus`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: 'Ozirus Agency', locale: 'fr_FR', type: 'article', publishedTime: DATE, images: ['/og-image.jpg'] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og-image.jpg'] },
};

const DEFINITION =
  'L’architecture cognitive d’une entreprise est l’ensemble de ce qui fait réfléchir une IA comme elle : sa mémoire, ses règles, ses méthodes, ses accès, ses tests et son historique. Le modèle d’IA est le moteur. L’architecture cognitive est le cerveau.';

const ROWS = [
  ['Mémoire', 'Clients, documents, décisions passées', 'Dans une base à votre nom, exportable', 'L’IA oublie votre entreprise'],
  ['Règles', 'Ce que l’IA peut faire seule ou doit faire valider', 'Dans des fichiers lisibles, qui vous appartiennent', 'Vos limites sont à réécrire'],
  ['Méthodes', 'Votre façon de répondre, de chiffrer, de relancer', 'Décrites hors de l’outil du fournisseur', 'Votre savoir-faire reste chez lui'],
  ['Accès', 'Vos outils et vos comptes', 'Ouverts à votre nom, révocables par vous', 'Chaque connexion est à refaire'],
  ['Tests', 'Vos cas réels, avec la bonne réponse attendue', 'Dans un jeu de tests que vous pouvez relancer', 'Impossible de comparer deux modèles'],
  ['Historique', 'Ce que l’IA a fait, et pourquoi', 'Dans un journal que vous pouvez consulter', 'Aucune preuve en cas de litige'],
];

const TEST = [
  'Pouvez-vous changer de modèle d’IA sans réécrire vos consignes ?',
  'Pouvez-vous exporter la mémoire de votre IA dans un format lisible ?',
  'Savez-vous où sont stockées vos conversations, et à quel nom est le compte ?',
  'Avez-vous une liste de cas réels pour vérifier qu’un nouveau modèle répond aussi bien ?',
  'Pouvez-vous retrouver pourquoi l’IA a pris une décision le mois dernier ?',
  'Si votre prestataire disparaît demain, gardez-vous le code et les accès ?',
];

const FAQ = [
  { q: 'Faut-il créer son propre modèle d’IA pour être indépendant ?', a: 'Non. Pour une PME, louer un modèle est le bon choix. Il suffit que la mémoire, les règles, les méthodes, les accès, les tests et l’historique restent chez elle : le modèle peut alors être remplacé.' },
  { q: 'Utiliser Claude ou ChatGPT, est-ce déjà être dépendant ?', a: 'Pas en soi. La dépendance commence quand la mémoire et les méthodes de l’entreprise n’existent que dans le compte du fournisseur, sans copie exploitable ailleurs.' },
  { q: 'Un protocole ouvert comme MCP suffit-il ?', a: 'Non. MCP facilite la connexion entre une IA et vos outils. La mémoire, les règles et les tests peuvent rester enfermés chez un fournisseur, même avec un protocole ouvert.' },
  { q: 'Par quoi commencer ?', a: 'Par la mémoire et les règles : mettez vos consignes par écrit dans vos propres fichiers, et vos données dans une base à votre nom. Ajoutez ensuite une vingtaine de cas réels pour tester chaque modèle.' },
];

const SOURCES = [
  { t: 'What is a cognitive architecture?', by: 'Harrison Chase, LangChain', href: 'https://www.langchain.com/blog/what-is-a-cognitive-architecture' },
  { t: 'Your harness, your memory', by: 'Harrison Chase, LangChain, 11 avril 2026', href: 'https://langchain.com/blog/your-harness-your-memory' },
  { t: 'Own your intelligence', by: 'Harrison Chase, LangChain, 25 juillet 2026', href: 'https://langchain.com/blog/own-your-intelligence' },
  { t: 'AI vendor lock-in moves beyond the model', by: 'Liz Hughes, TechTarget, 5 octobre 2026', href: 'https://www.techtarget.com/it-strategy/news/366651575/AI-vendor-lock-in-moves-beyond-the-model' },
  { t: 'Africa’s data centre capacity on back foot despite investment push', by: 'ITWeb, 18 février 2026, d’après l’Africa Data Centres Association', href: 'https://www.itweb.co.za/article/africas-data-centre-capacity-on-back-foot-despite-investment-push/dgp45MaBbknqX9l8' },
];
const Src = ({ n }: { n: number }) => <a className={s.ref} href={`#source-${n}`} aria-label={`Source ${n}`}>[{n}]</a>;

const ORG = { '@id': 'https://ozirus.agency/#organization' };
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article', headline: TITLE, description: DESCRIPTION, url: URL, mainEntityOfPage: URL, inLanguage: 'fr',
      datePublished: DATE, dateModified: DATE, image: 'https://ozirus.agency/og-image.jpg',
      author: { '@type': 'Person', '@id': 'https://ozirus.agency/#wilfried-fotie', name: 'Wilfried Fotie', url: 'https://www.linkedin.com/in/wilfried-fotie/' },
      publisher: { '@type': 'Organization', ...ORG, name: 'Ozirus Agency', url: 'https://ozirus.agency' },
      about: { '@id': `${URL}#definition` }, citation: SOURCES.map(x => x.href),
    },
    { '@type': 'DefinedTerm', '@id': `${URL}#definition`, name: 'Architecture cognitive d’une entreprise', description: DEFINITION, url: URL },
    { '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://ozirus.agency' },
        { '@type': 'ListItem', position: 2, name: 'Architecture cognitive', item: URL },
      ],
    },
  ],
};

export default function Page() {
  return (
    <main className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className={s.article}>
        <h1 className="ozh-h1">Qui détient le cerveau de votre entreprise&nbsp;?</h1>
        <p className={s.by}>
          Par <a href="https://www.linkedin.com/in/wilfried-fotie/" target="_blank" rel="noopener noreferrer">Wilfried Fotie</a>, fondateur d’Ozirus.{' '}
          <time dateTime={DATE}>23 décembre 2026</time>
        </p>

        <h2 id="definition">Architecture cognitive&nbsp;: la définition</h2>
        <p className={s.definition}>{DEFINITION}</p>
        <p>
          Le terme vient du monde des agents IA, où il décrit la façon dont un système réfléchit&nbsp;: les étapes, les consignes et
          les appels au modèle qui mènent d’une demande à une action <Src n={1} />. Ozirus l’applique à l’entreprise entière.
        </p>

        <h2>Pourquoi elle ne doit pas appartenir à votre fournisseur d’IA</h2>
        <p>
          Quand la mémoire d’un agent vit dans un système fermé, changer de modèle coûte cher, car il faut repartir sans elle <Src n={2} />.
          Le blocage vient rarement du modèle lui-même&nbsp;: il vient du contexte, de la mémoire, des intégrations et des tests <Src n={4} />.
        </p>
        <p>
          Celui qui détient ces éléments fixe le prix, les limites et la date de fin. Votre entreprise travaille alors selon ses
          règles. <strong>Louez le modèle. Gardez le cerveau.</strong>
        </p>

        <h2>Les six éléments à garder chez vous</h2>
        <div className={s.scroll} tabIndex={0} role="region" aria-label="Tableau des six éléments">
          <table>
            <thead><tr><th scope="col">Élément</th><th scope="col">Ce que c’est</th><th scope="col">Chez vous</th><th scope="col">Si vous le perdez</th></tr></thead>
            <tbody>
              {ROWS.map(([a, b, c, d]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}
            </tbody>
          </table>
        </div>

        <h2>Le test en 6 questions</h2>
        <p>Chaque «&nbsp;non&nbsp;» est un point de dépendance. Ces questions reprennent les critères cités par les spécialistes <Src n={2} /> <Src n={3} />, traduits pour un dirigeant.</p>
        <ol className={s.test}>{TEST.map(q => <li key={q}>{q}</li>)}</ol>

        <h2>En Afrique, l’enjeu est double</h2>
        <p>
          Le continent compte 20&nbsp;% de la population mondiale et 0,6&nbsp;% de la capacité mondiale des centres de données <Src n={5} />.
          La plupart des entreprises dépendent donc d’une infrastructure lointaine, en plus du modèle. Garder sa mémoire chez soi, et
          faire tourner un modèle local quand c’est possible, réduit les deux dépendances à la fois.
        </p>

        <h2>Questions fréquentes</h2>
        {FAQ.map(f => <section key={f.q}><h3>{f.q}</h3><p>{f.a}</p></section>)}

        <aside className={s.cta}>
          <h2>Votre IA vous appartient-elle&nbsp;?</h2>
          <p>On passe les six points en revue avec vous, en 30 minutes. C’est gratuit.</p>
          <Link href="/#contact" className="ozh-pill-btn">Vérifier ma dépendance</Link>
        </aside>

        <h2>Sources</h2>
        <ol className={s.sources}>
          {SOURCES.map((x, i) => (
            <li key={x.href} id={`source-${i + 1}`}><a href={x.href} target="_blank" rel="noopener noreferrer">{x.t}</a>, {x.by}</li>
          ))}
        </ol>
      </article>
    </main>
  );
}
