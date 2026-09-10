export const contentIcons = [
  'trophy',
  'palette',
  'bus',
  'megaphone',
  'users',
  'shield',
  'award',
  'calendar',
  'star',
  'check',
] as const;

export type ContentIcon = (typeof contentIcons)[number];

export type ContentImage = {
  url?: string;
  key?: string;
};

export type ContentCard = {
  title: string;
  description: string;
  icon: ContentIcon;
};

export type TimelineStep = {
  date: string;
  title: string;
  description: string;
  icon: ContentIcon;
};

export type SiteContent = {
  home: {
    heroBadge: string;
    heroTitle: string;
    heroHighlight: string;
    heroTagline: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    heroImage: ContentImage;
    prioritiesHeading: string;
    prioritiesDescription: string;
    priorities: ContentCard[];
    aboutHeading: string;
    aboutTitle: string;
    aboutDescription: string;
    aboutValues: string[];
    aboutQuote: string;
    aboutImage: ContentImage;
  };
  about: {
    heroTitle: string;
    heroHighlight: string;
    heroTagline: string;
    storyHeading: string;
    storyParagraphs: string[];
    visionHeading: string;
    visionParagraphs: string[];
    values: Array<{ label: string; icon: ContentIcon }>;
    visionImage: ContentImage;
    timelineHeading: string;
    timeline: TimelineStep[];
    structureHeading: string;
    structure: ContentCard[];
  };
  members: {
    eyebrow: string;
    title: string;
    titleHighlight: string;
    description: string;
    teamHeading: string;
    schoolsHeading: string;
    schoolsDescription: string;
    missingSchoolTitle: string;
    missingSchoolLinkLabel: string;
  };
  calendar: {
    title: string;
    description: string;
    emptyText: string;
  };
};

export type TeamMember = {
  id: string;
  role: string;
  name: string;
  photoUrl?: string;
  photoKey?: string;
  sortOrder: number;
};

export type School = {
  id: string;
  name: string;
  address?: string;
  sortOrder: number;
};

export const siteContentDefaults: SiteContent = {
  home: {
    heroBadge: 'Oficiálna stránka zastupiteľstva',
    heroTitle: 'Hlas mladých',
    heroHighlight: 'v Košiciach',
    heroTagline: '„Študenti pre Košice, Košice pre študentov“',
    primaryCtaLabel: 'PRIDAJ SA K NÁM',
    primaryCtaUrl: 'https://forms.gle/aGPpSPPQGxKFhVZ48',
    secondaryCtaLabel: 'Napíš nám podnet',
    secondaryCtaUrl: '/kontakt',
    heroImage: {},
    prioritiesHeading: 'Naše priority pre rok 2025/2026',
    prioritiesDescription: 'Zameriavame sa na kľúčové oblasti, ktoré priamo ovplyvňujú každodenný život stredoškolákov v našom meste.',
    priorities: [
      { title: 'Šport a zdravý životný štýl', description: 'Rozvoj športu, podpora pohybu mládeže a vytváranie príležitostí na aktívne trávenie voľného času.', icon: 'trophy' },
      { title: 'Kultúra a kreativita', description: 'Prepájanie generácií, organizácia podujatí a rozvoj tvorivosti študentov v meste.', icon: 'palette' },
      { title: 'Doprava a verejný priestor', description: 'Zlepšovanie mobility študentov, bezpečnosti dochádzania, kvality verejného priestoru a podpory udržateľného životného prostredia z pohľadu mládeže v meste Košice.', icon: 'bus' },
      { title: 'PR a komunikácia', description: 'Sekcia zabezpečuje strategickú komunikáciu, mediálnu prezentáciu, správu komunikačných kanálov a budovanie povedomia o činnosti MSZ medzi študentmi a verejnosťou.', icon: 'megaphone' },
    ],
    aboutHeading: 'Kto sme?',
    aboutTitle: 'Platforma pre participáciu mladých na dianí v meste',
    aboutDescription: 'Mestské stredoškolské zastupiteľstvo Košice je občianske združenie, ktoré úzko spolupracuje s mestom Košice a jeho predstaviteľmi. Sme platformou, ktorá sprostredkúva hlas študentov v otázkach vzdelávania, športu a každodenného života v meste.',
    aboutValues: ['Transparentnosť', 'Spolupráca', 'Kontinuita', 'Rešpekt'],
    aboutQuote: 'Naším cieľom je, aby študenti mali istotu, že ich hlas je vypočutý pri formovaní mestských politík a rozhodnutí.',
    aboutImage: {},
  },
  about: {
    heroTitle: 'Kto vlastne',
    heroHighlight: 'sme?',
    heroTagline: '„Študenti pre Košice, Košice pre študentov“',
    storyHeading: 'Príbeh MSZ Košice: Ako sme zmenili hlas študentov v meste',
    storyParagraphs: [
      'Každá veľká vec sa začína jedným rozhovorom. Príbeh Mestského stredoškolského zastupiteľstva (MSZ) v Košiciach sa začal písať v roku 2023, keď náš zakladateľ Alex Báthory spolu so zástupcami študentských organizácií z iných miest stretol námestníčku primátora mesta Košice. Témou bolo zmysluplné zapojenie mládeže do diania v meste.',
      'Po sľubnom začiatku prišiel útlm, no iskru opätovne zapálila konferencia organizovaná priamo v Košiciach. Tam sme zachytili reálny a vážny záujem mesta o vytvorenie platformy pre študentov. Alex Báthory zostavil zakladajúci výbor, ktorý pomohol formovať platformu, ktorá dnes združuje stovku aktívnych študentov.',
      'Najdôležitejšou úlohou bolo navrhnúť systém zastupiteľstva, ktorý by bol pre študentov zrozumiteľný a zároveň vážny. Chceli sme, aby sa formálna práca prirodzene prepájala s neformálnou atmosférou a novými priateľstvami. Po doladení pravidiel sme finálnu podobu odprezentovali mestu a dohodli spoluprácu. Ako formu fungovania sme zvolili občianske združenie (OZ), aby sme mohli získavať externé zdroje na realizáciu projektov.',
      'Dňa 17. novembra sme s mestom Košice slávnostne podpísali dohodu o spolupráci, založenú na princípoch úcty, partnerstva, otvorenosti a transparentnosti. Proces vyvrcholil 22. januára 2026 I. oficiálnym zasadnutím MSZ Košice za účasti zástupcov mesta a študentov. Odvtedy intenzívne spolupracujeme so samosprávou, školami a organizáciami pri zapájaní mladých ľudí do života mesta.',
      'Chcete vedieť, čo všetko odvtedy robíme? Všetky aktuálne informácie, úspechy a reportáže nájdete v sekcii Novinky.',
    ],
    visionHeading: 'Naša vízia',
    visionParagraphs: [
      'Mestské stredoškolské zastupiteľstvo Košice je občianske združenie, ktoré tvorí platformu zameranú na zastupovanie záujmov mladých ľudí. Našou ambíciou je vytvárať moderné a inkluzívne mesto, kde mladí ľudia nie sú len divákmi, ale aktívnymi spolutvorcami.',
      'Zároveň vytvárame priestor, v ktorom sa mladí ľudia učia, ako funguje samospráva a demokracia v praxi, získavajú skúsenosti s organizovaním podujatí, tímovou spoluprácou a komunikáciou s verejnými inštitúciami. MSZ je miestom, kde si členovia budujú zodpovednosť, líderské schopnosti, nové kontakty a stretávajú inšpiratívne osobnosti verejného života v meste Košice.',
    ],
    values: [
      { label: 'Transparentnosť', icon: 'shield' },
      { label: 'Spolupráca', icon: 'users' },
      { label: 'Kontinuita', icon: 'calendar' },
      { label: 'Rešpekt', icon: 'award' },
    ],
    visionImage: {},
    timelineHeading: 'Cesta MSZ 2025/2026',
    timeline: [
      { date: '10. októbra 2025', title: 'Oficiálne založenie MSZ Košice', description: 'Oficiálne založenie Mestského stredoškolského zastupiteľstva Košice ako občianskeho združenia.', icon: 'star' },
      { date: '17. novembra 2025', title: 'Podpis memoranda s mestom Košice', description: 'Podpisanie memoranda o spolupráci medzi MSZ Košice a mestom Košice.', icon: 'star' },
      { date: '22. januára 2026', title: 'I. zasadnutie MSZ Košice', description: 'Prvé oficiálne zasadnutie MSZ Košice za účasti zástupcov mesta a študentov.', icon: 'check' },
    ],
    structureHeading: 'Naša Štruktúra',
    structure: [
      { title: 'Predsedníctvo', description: 'Strategické riadenie a koordinácia všetkých aktivít.', icon: 'users' },
      { title: 'Komisia pre Šport', description: 'Rozvoj športu, podpora pohybu mládeže a vytváranie príležitostí na aktívne trávenie voľného času.', icon: 'trophy' },
      { title: 'Komisia pre Kultúru', description: 'Prepájanie generácií a organizovanie kultúrnych podujatí.', icon: 'palette' },
      { title: 'Komisia pre Dopravu a Infrastruktúru', description: 'Zlepšovanie mobility študentov, bezpečnosti dochádzania, kvality verejného priestoru a podpory udržateľného životného prostredia z pohľadu mládeže v meste Košice.', icon: 'bus' },
      { title: 'Sekcia pre PR a komunikáciu', description: 'Sekcia zabezpečuje strategickú komunikáciu, mediálnu prezentáciu, správu komunikačných kanálov a budovanie povedomia o činnosti MSZ medzi študentmi a verejnosťou.', icon: 'megaphone' },
    ],
  },
  members: {
    eyebrow: 'Tím MSZ Košice',
    title: 'Kto za tým',
    titleHighlight: 'stojí?',
    description: 'Spoznajte vedenie a členské školy, ktoré spoločne tvoria lepšie Košice pre mladých.',
    teamHeading: 'Predsedníctvo',
    schoolsHeading: 'Zapojené školy',
    schoolsDescription: 'Zastupujeme študentov z celého mesta.',
    missingSchoolTitle: 'Tvoja škola tu chýba?',
    missingSchoolLinkLabel: 'NAPÍŠ NÁM',
  },
  calendar: {
    title: 'Kalendár',
    description: 'Automaticky načítané udalosti z Google Calendar vrátane minulých podujatí.',
    emptyText: 'Momentálne nie sú dostupné žiadne udalosti.',
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value.trim() || fallback : fallback;
}

function textList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const normalized = value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
  return normalized.length > 0 ? normalized : [...fallback];
}

function image(value: unknown): ContentImage {
  if (!isRecord(value)) return {};
  const url = typeof value.url === 'string' && value.url.trim() ? value.url.trim() : undefined;
  const key = typeof value.key === 'string' && value.key.trim() ? value.key.trim() : undefined;
  return { ...(url ? { url } : {}), ...(key ? { key } : {}) };
}

export function isContentIcon(value: string): value is ContentIcon {
  return (contentIcons as readonly string[]).includes(value);
}

function contentIcon(value: unknown, fallback: ContentIcon): ContentIcon {
  return typeof value === 'string' && isContentIcon(value) ? value : fallback;
}

function card(value: unknown, fallback: ContentCard): ContentCard {
  const source = isRecord(value) ? value : {};
  return {
    title: text(source.title, fallback.title),
    description: text(source.description, fallback.description),
    icon: contentIcon(source.icon, fallback.icon),
  };
}

function cards(value: unknown, fallback: ContentCard[]): ContentCard[] {
  if (!Array.isArray(value) || value.length === 0) return fallback.map((item) => ({ ...item }));
  return value.map((item, index) => card(item, fallback[index] ?? fallback[0]));
}

function timeline(value: unknown, fallback: TimelineStep[]): TimelineStep[] {
  if (!Array.isArray(value) || value.length === 0) return fallback.map((item) => ({ ...item }));
  return value.map((item, index) => {
    const source = isRecord(item) ? item : {};
    const base = fallback[index] ?? fallback[0];
    return { date: text(source.date, base.date), title: text(source.title, base.title), description: text(source.description, base.description), icon: contentIcon(source.icon, base.icon) };
  });
}

function values(value: unknown, fallback: SiteContent['about']['values']): SiteContent['about']['values'] {
  if (!Array.isArray(value) || value.length === 0) return fallback.map((item) => ({ ...item }));
  return value.map((item, index) => {
    const source = isRecord(item) ? item : {};
    const base = fallback[index] ?? fallback[0];
    return { label: text(source.label, base.label), icon: contentIcon(source.icon, base.icon) };
  });
}

export function normalizeSiteContent(value: unknown): SiteContent {
  const source = isRecord(value) ? value : {};
  const home = isRecord(source.home) ? source.home : {};
  const about = isRecord(source.about) ? source.about : {};
  const members = isRecord(source.members) ? source.members : {};
  const calendar = isRecord(source.calendar) ? source.calendar : {};

  return {
    home: {
      heroBadge: text(home.heroBadge, siteContentDefaults.home.heroBadge), heroTitle: text(home.heroTitle, siteContentDefaults.home.heroTitle), heroHighlight: text(home.heroHighlight, siteContentDefaults.home.heroHighlight), heroTagline: text(home.heroTagline, siteContentDefaults.home.heroTagline), primaryCtaLabel: text(home.primaryCtaLabel, siteContentDefaults.home.primaryCtaLabel), primaryCtaUrl: text(home.primaryCtaUrl, siteContentDefaults.home.primaryCtaUrl), secondaryCtaLabel: text(home.secondaryCtaLabel, siteContentDefaults.home.secondaryCtaLabel), secondaryCtaUrl: text(home.secondaryCtaUrl, siteContentDefaults.home.secondaryCtaUrl), heroImage: image(home.heroImage), prioritiesHeading: text(home.prioritiesHeading, siteContentDefaults.home.prioritiesHeading), prioritiesDescription: text(home.prioritiesDescription, siteContentDefaults.home.prioritiesDescription), priorities: cards(home.priorities, siteContentDefaults.home.priorities), aboutHeading: text(home.aboutHeading, siteContentDefaults.home.aboutHeading), aboutTitle: text(home.aboutTitle, siteContentDefaults.home.aboutTitle), aboutDescription: text(home.aboutDescription, siteContentDefaults.home.aboutDescription), aboutValues: textList(home.aboutValues, siteContentDefaults.home.aboutValues), aboutQuote: text(home.aboutQuote, siteContentDefaults.home.aboutQuote), aboutImage: image(home.aboutImage),
    },
    about: {
      heroTitle: text(about.heroTitle, siteContentDefaults.about.heroTitle), heroHighlight: text(about.heroHighlight, siteContentDefaults.about.heroHighlight), heroTagline: text(about.heroTagline, siteContentDefaults.about.heroTagline), storyHeading: text(about.storyHeading, siteContentDefaults.about.storyHeading), storyParagraphs: textList(about.storyParagraphs, siteContentDefaults.about.storyParagraphs), visionHeading: text(about.visionHeading, siteContentDefaults.about.visionHeading), visionParagraphs: textList(about.visionParagraphs, siteContentDefaults.about.visionParagraphs), values: values(about.values, siteContentDefaults.about.values), visionImage: image(about.visionImage), timelineHeading: text(about.timelineHeading, siteContentDefaults.about.timelineHeading), timeline: timeline(about.timeline, siteContentDefaults.about.timeline), structureHeading: text(about.structureHeading, siteContentDefaults.about.structureHeading), structure: cards(about.structure, siteContentDefaults.about.structure),
    },
    members: {
      eyebrow: text(members.eyebrow, siteContentDefaults.members.eyebrow), title: text(members.title, siteContentDefaults.members.title), titleHighlight: text(members.titleHighlight, siteContentDefaults.members.titleHighlight), description: text(members.description, siteContentDefaults.members.description), teamHeading: text(members.teamHeading, siteContentDefaults.members.teamHeading), schoolsHeading: text(members.schoolsHeading, siteContentDefaults.members.schoolsHeading), schoolsDescription: text(members.schoolsDescription, siteContentDefaults.members.schoolsDescription), missingSchoolTitle: text(members.missingSchoolTitle, siteContentDefaults.members.missingSchoolTitle), missingSchoolLinkLabel: text(members.missingSchoolLinkLabel, siteContentDefaults.members.missingSchoolLinkLabel),
    },
    calendar: { title: text(calendar.title, siteContentDefaults.calendar.title), description: text(calendar.description, siteContentDefaults.calendar.description), emptyText: text(calendar.emptyText, siteContentDefaults.calendar.emptyText) },
  };
}

export function parseOrderedIds(raw: string, availableIds: string[]): string[] {
  const requested = raw.split(',').map((id) => id.trim()).filter(Boolean);
  const known = new Set(availableIds);
  const seen = new Set<string>();
  const ordered = requested.filter((id) => known.has(id) && !seen.has(id) && (seen.add(id), true));
  return [...ordered, ...availableIds.filter((id) => !seen.has(id))];
}
