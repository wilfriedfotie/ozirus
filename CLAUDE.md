# Ozirus — Notes pour Claude Code

Site Next.js (App Router) de l'agence Ozirus + backoffice `/admin`.

## Commandes

- `pnpm dev` — dev server (Turbopack)
- `pnpm build` — build prod (Turbopack)
- `pnpm start` — serveur prod

Un seul `pnpm dev` à la fois : deux serveurs de dev sur le même dossier se disputent `.next` (CSS figé,
puis erreurs 500 `ENOENT _buildManifest.js.tmp`). Remède : arrêter les deux, `rm -rf .next`, relancer.

## Landings sur sous-domaine

`lib/subdomains.ts` (`SUBDOMAIN_ROUTES`) est la source unique : `mvp.ozirus.agency` → `/mvp`,
`formation.ozirus.agency` → `/formation-ia`, `resto.ozirus.agency` → `/resto`, `cdc.ozirus.agency` → `/cdc`, `ressources.ozirus.agency` → `/ressources`, `ozia.ozirus.agency` → `/ozia`. `next.config.ts` en génère les rewrites (seul `/`
est réécrit, sauf entrée `subpaths: true`). Sur un sous-domaine, un lien relatif vers `/` resservirait la landing : les liens
vers le site principal passent par `useMainSiteHref()` (`lib/useMainSiteHref.ts`). Chaque
landing a son propre header autonome (ancres de la page + CTA, aucun lien vers le reste du site) :
`SharedNav` se masque pour ces routes, détectées via `useSelectedLayoutSegment` (la route rendue),
pas via `pathname` (qui vaut `/` sur le sous-domaine). Ajouter un sous-domaine = une entrée dans `SUBDOMAIN_ROUTES` + le
domaine dans Vercel (Settings → Domains). Test local : `http://<sub>.localhost:<port>/`.

`/resto` est la landing reprise du projet `whatsapp-resto-saas` (classes Tailwind, pas de styles
inline comme `/mvp`). Le reset `* { margin:0; padding:0 }` de `globals.css` est hors `@layer` et
écrase les utilitaires Tailwind (`mx-auto`, `px-6`…) : la page est enveloppée dans `.resto-landing`,
exclue de ce reset. Ses CTA « essai gratuit » ouvrent WhatsApp (l'onboarding vit dans l'autre projet).

`/cdc` (contenu, stratégie, croissance pour PME camerounaises : resto, salon, sport, boutique) : DA orange
brûlé du flyer (`#FF5A0F` / `#E8400A`, grain SVG, flou de mouvement par copie floue de la photo) sur noir
`#050407`, photos Unsplash de vraies scènes afro (ids vérifiés). Pagination par section via
`usePagedScroll({ navOffset: 0 })` (header flottant, chaque page = 100vh). Logo officiel en blanc, titres Clash Display.
Tarifs validés (`PLANS`) : Présence 75 000, Croissance 150 000, Pilote auto 250 000 FCFA/mois, budget pub à part ;
tous les clients CDC ont leur **espace CDC Studio** (`../cdc-studio`, portail : tournages, vidéos, publications, idées,
résultats). Plus aucune mention d'Ozirus OS sur `/cdc`.
Page « Par métier » : 12 métiers (`TRADES`), chacun avec une mini-démo animée (`TradeDemo.tsx` : `chat` WhatsApp,
`reveal` avant/après, `reel`, `slots` créneaux, `catalog`, `growth`), remontée par `key` au changement d'onglet.

## Landing MVP (`/mvp`) et vidéo

Positionnement (déc. 2026) : **produit IA-native — SaaS ou app mobile** (agents IA, serveur MCP, télémétrie,
coûts IA, évals dès la v1), à côté d'une version **classique** (mobile, web, desktop). Ne pas réduire « nouvelle
génération » au SaaS. Section `#ia-native` (`NATIVE`, `TRACE`, `TraceConsole` dans `app/mvp/page.tsx`).
Vidéo de présentation = motion design généré en code : projet Remotion séparé `motion/` (exclu du tsconfig du site,
`npm run render` dans `motion/`), voix off ElevenLabs « Gabriel » (`motion/public/voiceover-v2.mp3`), scènes calées
au mot près (`warp`/`unwarp` de `motion/src/kit.tsx` pour la phrase réinsérée). Sortie web : `public/videos/mvp-explainer.mp4`.

## Home (`app/page.tsx`, `components/home/`)

Positionnement : agence IA pour deux cibles, **PME** (intégration IA, automatisations) **et porteurs de projet IA**
(lancement de produit, lien vers `/mvp`). **Ozirus OS n'est cité que dans la section Produits.** Pas d'étiquettes
en « bulles » au-dessus des titres (refusé : « ça fait trop IA »).
**Hero = choix du visiteur** (`components/home/HeroChoice.tsx`, sans fenêtre bloquante) : « l'IA dans mon entreprise »
→ son métier (17 secteurs, 1 clic) → la page se reconfigure (carrousel figé sur son secteur, démo Ozirus OS de son métier,
contacts pré-remplis via `sectorMessage`) ; « faire développer mon application » → `/mvp` (lien du header : « Développer mon application » ; ne pas énumérer app/SaaS/automatisation). Mémorisé dans `localStorage['ozirus_home_profile']`.
Région : sélecteur Europe / Afrique du header (Europe en premier) (`components/RegionSwitch.tsx`, `chooseCurrency` de `lib/currency.tsx`,
choix manuel gardé 90 j, appliqué en direct à tout le site), affiché sur la home et les pages secteur seulement.
Événements de mesure (après accord cookies) : `home_path`, `home_sector`, `home_contact`, `region_switch`.
Sept pages : `#accueil`, `#secteurs` (`SectorCarousel`), `#services`, `#produits` (`OsStepper`, piloté
par le secteur choisi dans le carrousel), `#projet-ia` (passerelle vers `/mvp`, fond blanc : promesses + les deux offres en ligne de prix,
prix et promo lus dans `OFFERS`/`PROMO` de `app/mvp/theme.ts`, source unique partagée avec la landing ; à droite
`ProductOrbit` : 4 visuels qui tournent sur un cercle 3D — app mobile (onboarding), SaaS,
automatisation (`AutomationFlow`, workflow dessiné pour la home), app desktop ; seul celui de devant est sans conteneur — appareils et écrans repris de la démo
`/mvp` via `ShowcaseDevice` exporté par `app/mvp/ProductExperience.tsx`),
`#realisations`, `#contact` (+ footer).
Textes par secteur (dont le **stock**, indispensable pour l'Afrique) : `sectorStory.ts`, avec la photo du carrousel
(`image` : photo **sans personne**, pas d'icône — demande explicite) ; données simulées : `osData.ts`.

**Devise de la home** (`lib/currency.tsx`, `CurrencyProvider` dans `app/page.tsx`) : FCFA si le visiteur vient d'un
pays africain (pays lu par `/api/geo`, en-tête Vercel `x-vercel-ip-country`, gardé 7 j en localStorage), euro sinon.
Forçage pour tester : `?cur=XAF` / `?cur=EUR`. En local, pas d'en-tête : euro. Montants des démos stockés en euros
(`formatMoney`, taux fixe 655,957) ; le menu resto a un prix de carte par devise (`price` centimes, `xaf`).
Tarifs MVP (`OFFERS` de `app/mvp/theme.ts`) : grille Afrique **dédiée** en FCFA (`priceXaf` : Sprint 650 000,
complet 1 100 000, promo appliquée par `promoPrice`), euros ailleurs ; même détection sur `/mvp` (`useDetectedCurrency`)
et dans la section Projet IA de la home. Les métadonnées SEO de `app/mvp/layout.tsx` restent en euros.
**Version européenne de la home** (`components/home/europe.ts`, `useRegion()` de `lib/currency.tsx` = même source que
la devise affichée) : hors Afrique, **aucun WhatsApp, Mobile Money, FCFA ni lieu africain**. Ozirus OS (`osSectorFor` :
commerces, clients, conversations, posts ; canaux `OS_CHANNELS` = site, Instagram, Facebook, TikTok), carrousel
(`storyFor`, `EU_BUSINESS`), carte resto (`MENU_ITEMS_EU` de `ChannelPhone.tsx`, paiement carte / Apple Pay / Google Pay),
`AutomationFlow`, capacités, services, cas clients (sans le quartier) et CTA (e-mail au lieu de WhatsApp). Toute nouvelle
donnée de démo africaine de la home doit avoir sa version dans `europe.ts`.

`OsStepper` : stepper en 6 étapes pilotées par le visiteur (clic ou flèches), **un seul appareil à la fois** :
iPhone Liquid Glass (`IPhone` de `app/mvp/devices.tsx`) côté client — commande sur le canal choisi (« on s'adapte »),
paiement, fidélité — et écran à bordure noire (`Bezel`, encoche, incliné en 3D) côté commerçant : lanceur des
18 modules, tableau de bord (style dashboard SaaS premium : cartes + graphiques en points, prévision, transactions),
« L'IA vous prévient » (rapport hebdo généré + notifications). Barre latérale = **tous** les modules, groupés
(`MENU`). Le menu resto du téléphone (`MenuSheet` de `ChannelPhone.tsx`) est **cliquable** : onglets Plats/Boissons/Desserts
(défilement), + / − ; le panier du visiteur (`CartCtx`/`useOrder`) est repris par la commande et le paiement.
Couleurs : base blanche neutre, primaire `#7967FF` (boutons/actif), une couleur par module (`MOD_COLOR`),
statuts colorés — retour client : « le noir sur blanc partout fait cheap ». Peu d'infos côté texte, animations
du logiciel minimales. Logo : `public/ozirus-mark.png` (copie de `app/favicon.ico`).
Mise en page : appareil très grand à gauche (débord), texte + étapes à droite.

**DA d'Ozirus OS** : DM Sans + Clash Display (titres/chiffres), aucun dégradé décoratif. La page Produits est blanche.

Grand écran (`PIN_QUERY` de `app/mvp/scroll.ts`) : `usePagedScroll` pagine au scroll (molette/clavier, Lenis),
une page = un écran sous le header ; le fond est un calque fixe `.ozh-backdrop` qui change de couleur
selon la page active (`PAGES` dans `page.tsx`). Sinon : défilement libre, chaque section porte son fond
(`--page-bg`). Largeur/marges `.ozh-container` = celles du header (1080px, 24px) : garder l'alignement.
Les ancres de `SharedNav` (route `/`) doivent suivre ces ids.
Nav fixe ↔ page : la home émet `ozirus:nav-theme` (`NavTheme` : fond, sombre, CTA, accent) à chaque changement de
page, et SharedNav émet `ozirus:goto-anchor` (annulable) sur ses liens `#…` pour que la home fasse le saut animé.

## Pages secteur (`/secteurs`, `/secteurs/[slug]`)

Données des 17 secteurs dans `lib/sectors/` (slugs = ids de `CAROUSEL` de la home). Rendu : `components/sectors/`
(`SectorExperienceClient`, `BeforeAfterShowcase`, `AiArchitectureDiagram`, `SectorsHub`, `SectorCard`, un seul module CSS).
**Même DA que la home**, refus explicite du « slop IA » : pas de pastille/icône au-dessus des titres, pas de Sparkles,
pas de dégradé décoratif, pas de jauge ou de « % d'impact » inventés, pas d'autoplay « simulation ». Fonds #F4F4F5 / blanc /
#0A0A0A / #7967FF (CTA), listes à filets, cartes blanches arrondies ; la couleur `accent` du secteur ne sert qu'au point
et au voile de la photo. Le hub ne reçoit que `toCardData` (pas toutes les données côté client).
**Communication axée WhatsApp** (marché africain) : chaque secteur a un récit dans `lib/sectors/whatsapp.ts`
(`WA_STORIES` : personnage + lieu, scène, conversation, résultat, 3 fonctions WhatsApp) joué dans un iPhone par
`WhatsAppStory.tsx` (vocaux, photos, demande de paiement, bandeau « Paiement MTN MoMo reçu »). Paiements cités :
Orange Money, MTN MoMo, Wave (plus de Stripe) ; montants en FCFA ; CTA principal = écrire sur WhatsApp.
**Deux expériences selon la région** (`useDetectedRegion` de `lib/currency.tsx`, même détection et même forçage
`?cur=XAF` / `?cur=EUR` que la devise) : WhatsApp = l'expérience **africaine** uniquement. Hors Afrique (défaut, et en
local), récit à part : le **récap du matin d'Ozia** (`lib/sectors/ozia.ts`, `OPS_STORIES` : commerce européen, e-mail /
site / appel / avis / paiement carte, une ligne « à valider » par le dirigeant ; rendu `OziaRecap.tsx`), CTA = réserver un
appel / e-mail, et le contenu commun passe par `localizeSector` (`lib/sectors/localize.ts` : FCFA → €, Mobile Money →
carte, WhatsApp → SMS / en ligne, lieux africains → européens). **Adapter, pas traduire** : la version européenne d'un métier est écrite à la main dans `lib/sectors/europe.ts`
(`EU_OVERRIDES`, chemin → texte : Doctolib, Planity, Zenchef, Shopify, espace client, appli chantier, retours e-commerce,
finance = courtage et non microfinance) ; les règles génériques de `localize.ts` ne sont que le filet de sécurité. Une nouvelle
donnée de secteur doit avoir sa version européenne et rester propre (aucune trace de WhatsApp, MoMo, FCFA, cash, diaspora,
Douala… dans le rendu hors Afrique) ; `staleEuropeOverrides()` liste les chemins devenus invalides. Le hub passe par `localizeCard`. La page reste invisible le
temps de la détection. Le `<title>` / les métadonnées SEO (serveur, statiques, une seule version) sont **neutres, Europe en premier** : pas de WhatsApp,
Mobile Money, FCFA ni microfinance en tête (mots-clés africains en fin de liste) ; idem pour le SEO global de `app/layout.tsx`.
Un nouveau secteur doit avoir son entrée dans `WA_STORIES` **et** dans `OPS_STORIES`.
**Lisibilité + GEO** (« peu de gens lisent ») : sommaire collant (`Toc`), freins en cartes (coût mis en avant), délai de
mise en place en grand chiffre, frise de déploiement, résultat avant/après affiché en premier ; le détail passe dans des
`<details>` (`More`). **Hero = schéma du système en 4 temps** (`HeroSchema.tsx` : vos clients demandent → Ozia comprend →
c'est fait → vous pilotez, outils + exemple concret par étape, chiffres clés en pied) ; titre pleine largeur, sans étiquette au-dessus ;
la photo du métier + la démo WhatsApp / récap Ozia sont dans « L'exemple » (`#histoire`).
Ordre : hero → **freins (ce qui coûte le plus cher)** → l'exemple → avant / après → comment ça marche → projets → … **Tout le texte reste dans le HTML serveur** : onglets avant/après et étapes du flux rendus en entier
avec `hidden` (jamais seulement l'onglet actif), comparatif dans un `<details>`.
**Leviers de Cialdini** (`lib/sectors/proof.ts`, preuves réelles uniquement, jamais passées par `localizeSector`) :
réciprocité (le diagnostic offert laisse un plan), engagement (freins **à cocher**, repris dans le message WhatsApp / e-mail /
modale de contact via `ozirus:open-contact-modal` `detail.message`), preuve sociale + autorité (`PROJECTS` réels d'Ozirus,
3 par secteur via `projectsFor`, ceux centrés WhatsApp/Mobile Money marqués `africaOnly`), sympathie (`TEAM`), unité et rareté
honnête (`PERSUASION_COPY` par région). Les récits WA/Ozia sont étiquetés « Scénario type » : aucun témoignage ni chiffre inventé.

## Hub de ressources (`ressources.ozirus.agency`, `lib/ressources.ts`)

Liens à envoyer en réponse aux commentaires LinkedIn (quiz, calculateurs, guides). **Une ressource = un fichier HTML
autonome** dans `content/ressources/<slug>.html` : `plan-ia.html` → `ressources.ozirus.agency/plan-ia`. Un artifact Claude
se **télécharge** (`read_file` du serveur claude-artifacts avec `paths`, puis copie du fichier sauvegardé), jamais recopié
à la main, et le HTML n'est pas retouché : description, date, masquage et lien de l'artifact source vont dans la fiche
`<slug>.json` (`artifact`, `title`, `description`, `tagline`, `cta`, `cover`, `date`, `hidden`), qui survit à un nouveau téléchargement. Mettre à jour
une ressource = re-télécharger l'artifact noté dans sa fiche.
**Un Claude Doc** (artifact « 📄 », pas de HTML à télécharger) : l'exporter en HTML (outil `export` du connecteur Claude Docs),
récupérer le code JSX de chaque schéma (lecture du nœud du widget), puis `node scripts/ressource-from-doc.mjs <slug> <export.html>
<id-widget>=<code.jsx>` : le texte du Doc est enveloppé tel quel dans la page Ozirus, schémas rendus en SVG. Champ `kit` de la fiche =
fichier à télécharger dans `public/` (sans lui, bouton « Recevoir le kit par e-mail »). Aucun code à toucher. La route `app/ressources/[slug]/route.ts` sert le fichier en y injectant l'aperçu de lien
(Open Graph, canonical, favicon) et la police « Clash Display » (`public/fonts/`) ; l'image d'aperçu est générée par
`[slug]/og` (Clash Display en `.ttf` et logo violet dans `lib/og-assets/`, composition du haut de la home ; 2e ligne violette et bouton via `tagline` / `cta` de la fiche). Tout est prérendu au build : nouvelle ressource = en ligne au
prochain déploiement. L'accueil (`app/ressources/page.tsx`) liste les ressources non masquées en cartes (vignette = `cover` de la fiche, image dans
`public/ressources/`, aperçu du **résultat** et non du titre ; à défaut, l'image d'aperçu) et finit par la signature de Wilfried. Les ressources ne passent
pas par le layout du site (ni bandeau cookies, ni mesure d'audience) : un traceur ajouté dans une ressource doit respecter
`/cookies`. Sous-domaine déclaré avec `subpaths: true` dans `SUBDOMAIN_ROUTES` (réécrit aussi `/<slug>`).

## Landing Ozia (`ozia.ozirus.agency`, `app/ozia/`)

Liste d'attente d'Ozia, l'IA d'Ozirus présentée comme une collègue qui travaille sans qu'on lui écrive (mémoire de
l'entreprise + mémoire privée, routines à heure fixe / sur événement / sur demande, présente dans e-mail, Teams, Slack,
site et logiciels, validation d'abord). Europe d'abord : ni WhatsApp, ni Mobile Money, ni FCFA. Démo = `OziaRecap` des pages
secteur, par métier (`OPS_STORIES`). Formulaire `WaitlistForm` (court dans le hero, complet en bas) → `/api/ozia/waitlist` :
fiche dans Firestore `ozia_waitlist` via firebase-admin (règles `if false`, id = hash de l'e-mail, une 2e inscription complète
la fiche), e-mail à Ozirus + confirmation à l'inscrit. Événement de mesure `ozia_waitlist` (après accord cookies).
Aucun chiffre ni témoignage inventé ; le prix n'est pas annoncé.

## Cookies (`lib/consent.ts`, `components/CookieConsent.tsx`, `/cookies`)

Consentement maison : cookie `ozirus_consent` (`{analytics, at, v}`, 182 j, domaine `.ozirus.agency` en prod pour
les sous-domaines). Vercel Analytics n'est monté qu'après accord (`LayoutClientWrapper`) et `beforeSend` jette tout
événement si l'accord est retiré. Bandeau masqué sur `/admin`, `/book`, `/login`, `/dev`. Chaque footer a un lien
« Cookies » (`CookieSettingsLink`, événement `ozirus:open-cookie-settings`). Tout nouveau traceur non essentiel doit
passer par `analyticsAllowed()` et être décrit sur `/cookies`.

## Espace Partenaires (`/partners`, `partners.ozirus.agency`)

Qualification de prospects par des setters (e-mail puis appel). **Tout est vérifié côté serveur** :
- Connexion : `app/api/partners/auth` pose un cookie httpOnly signé `ozirus_partners` (`lib/partners/session.ts`,
  HMAC avec `PARTNERS_SESSION_SECRET` ou `AUTH_SECRET`, 30 j). Admin = `PARTNERS_ADMIN_KEY` ou compte Google admin
  (NextAuth) ; setter = e-mail + PIN. Aucune clé ni liste d'accès dans le code client.
- `middleware.ts` refuse (401) toute route `/api/partners/*` sans session, sauf `auth` et `resend-webhook`
  (signé par `RESEND_WEBHOOK_SECRET`, refusé en production sans ce secret).
- Données : les règles Firestore `partners_*` sont à `if false`. Le navigateur passe par `/api/partners/data`
  (`lib/partners/service.ts` = proxy fetch, même interface), qui lit avec firebase-admin
  (`lib/partners/serverService.ts`, identifiants `FIREBASE_SERVICE_ACCOUNT`). Un setter ne voit que ses prospects,
  ne reçoit aucun PIN et ne peut ni réattribuer ni supprimer.
- E-mails : `send-email` via Resend. **Adresse** d'envoi = `PARTNERS_EMAIL_FROM` (wilfried@ozirus.agency), refusée si hors
  `@ozirus.agency` ; seul le **nom affiché** suit le setter. Réponses : e-mail du setter, sinon `normalizeReplyTo` (wilfried@ozirus.agency,
  l'ancienne `info.ozirus@gmail.com` des réglages enregistrés est remplacée à la lecture).



`inputStyle`, `labelStyle`, `tabBtn`, `segmented`, `primaryBtnStyle`, `sectionTitle` : copie conforme des
styles du backoffice (`app/admin/page.tsx`). Tout nouveau formulaire (admin ou public) les importe au lieu
d'inventer un style ; une page d'une autre couleur ne surcharge que l'accent (cf. modale de
`app/formation-ia/page.tsx`, en rouge).

Listes déroulantes : `components/forms/Select.tsx` (jamais de `<select>` natif). Déclencheur au style
`inputStyle`, liste en portal (pas rognée par une modale), clavier complet, prop `accent`.

Police : DM Sans (300 → 800) et Clash Display sont chargées par `next/font` dans `app/layout.tsx`.
Référencer `var(--font-sans-loaded)` / `var(--font-display-loaded)`, jamais `system-ui` (hors design
system). Toute graisse utilisée doit être chargée, sinon le navigateur synthétise un faux gras.

## Structure `/admin`

Backoffice protégé par un auth simple : clé partagée dans l'URL (`?key=...`) ou email
whitelisté (`ADMIN_ALLOWED_EMAILS`), stocké dans `localStorage['ozirus_admin_auth']`.
Ce pattern d'auth est dupliqué dans chaque page `/admin/*` (pas de layout partagé) —
à reproduire à l'identique pour toute nouvelle page admin.

Le hub `/admin` (app/admin/page.tsx) liste les outils sous forme de cartes cliquables
(`sections`), chacune renvoyant vers une page dédiée (`/admin/leads`, `/admin/marketing`,
`/admin/core`, `/admin/manager`, `/admin/brief`...).

### Firestore & règles de sécurité

Client Firebase partagé dans `lib/firebase.ts` (`db`), config via `NEXT_PUBLIC_FIREBASE_*`.
Collections utilisées : `documents`, `marketing`, `campaigns`, `prospects`,
`lead_scores`, `lead_messages`, `formation_preinscriptions` (formulaire public de la landing formation).

`firestore.rules` à la racine reflète les règles de la console Firebase. Il doit
lister **toutes** les collections ci-dessus : déployer un fichier partiel révoque
l'accès aux collections absentes. Les règles sont actuellement ouvertes
(`allow read, write: if true`) car il n'y a pas d'authentification Firebase —
l'auth `/admin` est purement côté client. Une nouvelle collection nécessite une
entrée dans ce fichier **et** un déploiement, sinon les requêtes échouent avec
`FirebaseError: Missing or insufficient permissions`.

## Module Documents (`app/admin/documents/`)

Bibliothèque des propositions commerciales, factures et contrats archivés dans la
collection Firestore `documents`.

- `documentsService.ts` — CRUD (`list`/`get`/`create`/`update`/`setStatus`/`remove`).
  Firestore rejette `undefined` : `stripUndefined()` nettoie récursivement avant
  écriture (même besoin que `app/admin/leads/page.tsx`).
- `page.tsx` — layout split-screen : liste filtrable à gauche (type, statut,
  recherche), aperçu A4 en lecture seule à droite. Le téléchargement PDF capture
  `.doc-preview-page` via html2canvas + jsPDF, comme l'éditeur capture `.a4-page`.

Un document stocke ses métadonnées à plat (`kind`, `status`, `clientName`,
`totalTTC`...) pour pouvoir filtrer sans tout charger, **plus** un `payload` qui est
le dump brut de l'état de l'éditeur — volontairement non typé champ par champ pour
qu'ajouter un champ dans `/admin` ne casse pas la persistance.

`kind` est dérivé du couple `docType`/`docMode` de l'éditeur : le mode CONTRAT prime,
une PROPOSITION COMMERCIALE en mode CONTRAT est archivée comme `CONTRAT`. Les autres
`docType` (badge, carte, social) ne sont pas archivés — seul le brouillon local est écrit.

### Conversion proposition → contrat → facture

`documentsService.convert(sourceId, target)` crée un **nouveau** document dérivé et
laisse la source intacte (la proposition envoyée au client ne doit pas se transformer
sous ses pieds). Chaînage autorisé par `CONVERT_TARGETS` dans `page.tsx` :
proposition → contrat|facture, contrat → facture, facture → terminal.

La conversion réécrit `docType`/`docMode` dans le payload (ce sont eux qui pilotent le
rendu de l'éditeur), régénère le numéro selon le préfixe du type (`PC`/`CTR`/`F`), puis
ouvre `/admin?doc=<nouvel id>`. Un contrat reçoit une `contractStartDate` et perd son
`validUntil` (il prend effet, il n'expire pas) ; une facture reçoit une échéance à 30 jours.

⚠️ L'effet « Defaults » de `app/admin/page.tsx` régénère numéro et `validUntil` à chaque
changement de `docType`/`docMode`. Il est gardé par le ref `isEditingStoredDoc`, posé
**avant** le fetch Firestore : sans ce garde, ouvrir un document archivé écraserait son
numéro au chargement. « DUPLIQUER » remet le ref à `false` pour obtenir un numéro neuf.

### Aller-retour éditeur ↔ bibliothèque

Dans `app/admin/page.tsx`, `buildPayload()` / `applyPayload()` sont les deux moitiés
de la sérialisation et doivent rester synchronisées à chaque nouveau champ d'état.
`/admin?doc=<id>` charge un document existant dans l'éditeur (`currentDocId` non nul
⇒ « Sauvegarder » fait un update ; « DUPLIQUER » détache l'id pour créer une copie).

### Pas d'`alert()` dans le backoffice

`alert()` gèle la page entière (et bloque toute automatisation navigateur). Les
confirmations et erreurs passent par le toast non bloquant local à chaque page
(`showToast(kind, message)`). Seul le `confirm()` de suppression est conservé,
volontairement, parce que l'action est destructive.

### Design system des outils admin

Toutes les pages d'outils suivent le même layout **split-screen** (voir
`app/admin/page.tsx`, section "Outils Création") :

- Panneau gauche fixe **480px**, fond blanc, scrollable, avec :
  - header (retour + titre + icône `lucide-react`)
  - sélecteurs de haut niveau en `<select>` ou pills (`tabBtn`)
  - navigation locale par icônes (`subTab`) entre groupes de champs
  - formulaire scrollable (`sectionTitle`, `labelStyle`, `inputStyle`)
  - footer sticky avec bouton d'action principal (`primaryBtnStyle`, fond `#7967FF`)
- Panneau droit flexible : **aperçu live** du document final (feuille blanche avec
  ombre portée, pas juste un résumé de formulaire)

Couleur primaire : `#7967FF`. Tokens de couleur habituels : ink `#0F172A`,
muted `#64748B`, faint `#94A3B8`, border `#E2E8F0`, surface `#F8FAFC`.

Ne pas réinventer un nouveau design pattern pour un outil admin — copier ce layout.

## Module Roadmap MVP (`app/admin/mvp-roadmap/`)

Plan marketing de l'offre MVP (mvp.ozirus.agency) : objectif et funnel calculé à l'envers depuis
« 1 client », personas, canaux et budget ads, scripts de prospection et d'appel, script vidéo,
plan semaine par semaine. Tout le contenu est dans `roadmapData.ts` (prix à garder aligné avec
`OFFER` de `app/mvp/page.tsx`). Hypothèses, budget et cases cochées sont stockés dans
`localStorage['ozirus_mvp_roadmap']` (propre au navigateur, pas de Firestore). Export PDF :
une capture html2canvas de la feuille, découpée en pages A4.

## Module Brief Client (`app/admin/brief/`)

Outil de collecte d'informations client, adaptatif selon le type de projet vendu
(site web, application, automatisation IA, autre prestation). Objectif : un seul
formulaire qui "parle à tout le monde" quel que soit le type de client, rempli par
l'agence pendant l'échange avec le client (pas un formulaire public envoyé au client).

- `briefData.ts` — définit les types de projet (`PROJECT_TYPES`), les statuts client
  (`CLIENT_STATUSES` : en réflexion / en négociation / payé / perdu), les groupes de
  champs communs (`COMMON_GROUPS`) et de clôture commerciale (`CLOSING_GROUP`).
- `exportDocx.ts` — génère le `.docx` via la lib `docx` (v9). **Toujours importé
  dynamiquement** (`await import('./exportDocx')`) au moment du clic export, jamais
  en import statique en tête de `page.tsx` — un import statique fait planter
  Turbopack en dev avec `SyntaxError: 'super' keyword unexpected here`.
- `page.tsx` — layout split-screen standard (voir plus haut). Pas de sauvegarde
  serveur/Firestore par choix explicite du client : tout reste en state React côté
  navigateur, seul l'export `.docx` fait sortir la donnée.

### Statut client change le contenu du formulaire, pas juste son apparence

Le statut client (`ClientStatusId`) pilote quelles questions sont posées, pas
seulement un badge visuel — décision explicite du client Ozirus :

- Tant que non payé (`thinking`/`negotiating`/`lost`) : `COMMON_GROUPS` (infos client +
  contexte/objectifs commerciaux) + `projectType.groups` (specs de vente par type) +
  `CLOSING_GROUP` (budget/délai/décideur) — c'est un brief de **découverte commerciale**.
- Dès `paid` : seul le premier groupe de `COMMON_GROUPS` (identité du contact) est
  gardé ; le reste bascule sur `projectType.paidGroups` (accès techniques, comptes,
  contenus à fournir — spécifique à chaque type de projet) + `PAID_CLOSING_GROUP`
  (modalités de paiement reçues, date de lancement, interlocuteur, cadence de reporting).
  C'est un brief de **cadrage/kickoff**, plus de questions de vente (budget, "qui décide").

Cette bascule est dupliquée à l'identique dans `page.tsx` (aperçu live) et
`exportDocx.ts` (export Word) — les deux doivent rester synchronisés si on ajoute un
groupe. Tout nouveau `ProjectTypeDef` dans `PROJECT_TYPES` doit définir `paidGroups`
(le champ est obligatoire dans l'interface, pas optionnel).

## Système de réservation (`lib/booking/`, `/book/<slug>`, `/admin/bookings`)

Calendly maison, générique : une **page de réservation** (`booking_pages`) porte toute la config
(type `meeting` = rendez-vous, ou `table` = capacité en unités/couverts pour un resto), horaires
hebdo dans le fuseau de la page, préavis, tampon, jours fermés, questions, confirmation auto/manuelle.
- `lib/booking/slots.ts` — calcul pur des créneaux (Intl, gère les changements d'heure).
- `lib/booking/service.ts` — Firestore. Toute prise de créneau passe par une transaction sur
  `booking_days/{pageId}__{YYYY-MM-DD}` (verrou anti double-réservation, chevauchements inclus).
- `app/api/booking/[slug]` (créneaux + création, validée serveur) et `app/api/booking/manage/[id]`
  (lien d'annulation à jeton remis au client).
- `components/booking/BookingWidget.tsx` — widget réutilisable (landing MVP : page `mvp-appel`,
  repli WhatsApp si la page n'existe pas) ; `/book/<slug>?embed=1` pour l'iframe sur un site tiers.
- E-mails à chaque réservation (`notifyBooking` dans la route) : avis à `page.notifyEmail` (défaut : boîte Ozirus) + confirmation
  au client avec son lien d'annulation. Un échec d'envoi n'annule jamais la réservation.

## E-mails (`lib/mailer.ts`)

Adresse publique d'Ozirus (site, /mvp, mentions légales) : **wilfried@ozirus.agency** (Zoho, DNS chez GoDaddy).
`info.ozirus@gmail.com` reste l'identifiant de connexion admin (`ADMIN_ALLOWED_EMAILS`, NextAuth) et le compte Firebase.
Resend : domaine `ozirus.agency` (DKIM `resend._domainkey` + sous-domaine `send.`, sans toucher au SPF Zoho).

`sendMail` côté serveur : Resend (`RESEND_API_KEY` + `RESEND_FROM_EMAIL`/`PARTNERS_EMAIL_FROM`) sinon SMTP (`SMTP_HOST/USER/PASS`),
boîte Ozirus = `CONTACT_EMAIL_TO` (défaut wilfried@ozirus.agency, boîte Zoho). Le formulaire de contact (`ContactModal`) poste sur
`/api/contact` (e-mail à Ozirus avec reply-to du visiteur + accusé de réception, champ piège `website`). Sans clés : 503.
**Hors Afrique, le seul canal de contact est ce formulaire** (ni WhatsApp ni lien e-mail sur la home et les pages secteur).
