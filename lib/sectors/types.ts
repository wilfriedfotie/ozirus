export type SectorBottleneck = {
  id: string;
  tag: 'Trésorerie' | 'Votre temps' | 'Ventes perdues' | 'Clients mécontents' | 'Organisation' | 'Conformité';
  title: string;
  symptom: string;
  hiddenCost: string;
  /** Pourcentage visuel d'impact (65 à 96) */
  severity: number;
};

export type BeforeAfterMoment = {
  time: string;
  label: string;
  beforeTitle: string;
  beforeDesc: string;
  beforePain: string;
  afterTitle: string;
  afterDesc: string;
  afterGain: string;
};

export type ComparisonRow = {
  process: string;
  before: string;
  after: string;
  impact: string;
};

export type ArchitectureStep = {
  id: string;
  phase: 'Entrée' | 'Cerveau IA' | 'Exécution' | 'Pilotage';
  title: string;
  tools: string[];
  description: string;
  liveSample: {
    label: string;
    content: string;
  };
};

export type SectorUseCase = {
  title: string;
  painSolved: string;
  howItWorks: string;
  tools: string[];
  deploymentTime: string;
};

export type SectorFaq = {
  q: string;
  a: string;
};

export type SectorExperience = {
  id: string;
  slug: string;
  name: string;
  accent: string;
  accentSoft: string;
  heroImage: string;
  secondaryImage: string;
  decisionMaker: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
    geoSummary: string;
    ogAlt: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    keyMetrics: { value: string; label: string }[];
  };
  bottlenecks: SectorBottleneck[];
  beforeAfter: {
    subtitle: string;
    timeline: BeforeAfterMoment[];
    comparisonTable: ComparisonRow[];
  };
  architecture: {
    subtitle: string;
    steps: ArchitectureStep[];
  };
  useCases: SectorUseCase[];
  roadmap: { step: string; title: string; detail: string }[];
  faqs: SectorFaq[];
  related: string[];
};
