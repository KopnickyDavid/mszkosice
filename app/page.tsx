import Image from 'next/image';
import type { Metadata } from 'next';
import { Bus, ChevronRight, Megaphone, Palette, Trophy } from 'lucide-react';
import heroImage from './hero.jpg';
import podpisImage from './podpis.jpg';
import Navbar from './components/navbar';
import Link from 'next/link';
import Footer from './components/footer';
import { getSiteContent } from './lib/contentStore';
import type { ContentIcon } from './lib/siteContent';

const SectionHeading = ({ children }: { children: React.ReactNode }) => <h2 className="text-3xl md:text-4xl font-bold font-montserrat text-white mb-8 relative inline-block">{children}<span className="block h-1 w-1/2 bg-kosice-yellow mt-2 rounded-full" /></h2>;

const icons: Record<ContentIcon, React.ComponentType<{ className?: string }>> = { trophy: Trophy, palette: Palette, bus: Bus, megaphone: Megaphone, users: Megaphone, shield: Megaphone, award: Megaphone, calendar: Megaphone, star: Megaphone, check: Megaphone };

export const metadata: Metadata = { title: 'Hlas mladých v Košiciach', description: 'Naše priority pre rok 2025/2026: Šport, Kultúra, Doprava a PR komunikácia.' };

export default async function Home() {
  const content = await getSiteContent();
  const home = content.home;
  const HeroImage = home.heroImage.url ?? heroImage;
  const AboutImage = home.aboutImage.url ?? podpisImage;

  return <main className="min-h-screen flex flex-col font-inter selection:bg-kosice-yellow selection:text-kosice-navy"><Navbar />
    <section className="relative h-screen flex items-center justify-center overflow-hidden"><div className="absolute inset-0 z-0"><Image src={HeroImage} alt={home.heroTitle} fill className="object-cover brightness-[0.45]" priority /><div className="absolute inset-0 bg-kosice-navy/45" /></div><div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-16"><div className="inline-block px-4 py-1.5 mb-8 border border-kosice-yellow/40 rounded-full bg-kosice-navy/70 text-kosice-yellow text-sm font-bold tracking-widest uppercase">{home.heroBadge}</div><h1 className="text-6xl md:text-8xl font-black font-montserrat text-white leading-[1.05] mb-8 tracking-tight">{home.heroTitle}<br /><span className="relative inline-block mt-4"><span className="text-kosice-yellow">{home.heroHighlight}</span><span className="absolute -bottom-4 left-0 w-full h-1.5 bg-kosice-yellow rounded-full" /></span></h1><p className="text-xl md:text-2xl text-white mb-12 max-w-2xl mx-auto font-semibold leading-relaxed">{home.heroTagline}</p><div className="flex flex-col sm:flex-row gap-6 justify-center items-center"><Link href={home.primaryCtaUrl} target={home.primaryCtaUrl.startsWith('http') ? '_blank' : undefined} rel={home.primaryCtaUrl.startsWith('http') ? 'noopener noreferrer' : undefined} className="inline-flex items-center justify-center px-10 py-4 bg-kosice-yellow text-kosice-navy font-black text-lg rounded-xl hover:bg-yellow-400 transition-colors uppercase tracking-wider">{home.primaryCtaLabel}</Link><Link href={home.secondaryCtaUrl} className="group inline-flex items-center gap-2 px-10 py-4 border-2 border-white text-white font-bold text-lg rounded-xl bg-kosice-navy/60 hover:bg-white hover:text-kosice-navy transition-colors">{home.secondaryCtaLabel}<ChevronRight size={20} className="transition-transform group-hover:translate-x-1" /></Link></div></div></section>
    <section className="py-24 bg-kosice-navy relative"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="text-center mb-16"><SectionHeading>{home.prioritiesHeading}</SectionHeading><p className="text-kosice-gray max-w-2xl mx-auto mt-4">{home.prioritiesDescription}</p></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">{home.priorities.map((priority, index) => { const Icon = icons[priority.icon]; return <div key={`${priority.title}-${index}`} className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-kosice-yellow/50 transition group"><Icon className={index % 2 ? 'text-kosice-yellow w-10 h-10 mb-4' : 'text-kosice-blue w-10 h-10 mb-4'} /><h3 className="text-xl font-bold text-white mb-2 font-montserrat text-balance">{priority.title}</h3><p className="text-kosice-gray text-sm leading-relaxed">{priority.description}</p></div>; })}</div></div></section>
    <section className="py-24 bg-kosice-dark border-y border-white/5"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex flex-col lg:flex-row items-center gap-16"><div className="lg:w-1/2 relative"><div className="relative rounded-2xl overflow-hidden border border-white/10"><Image src={AboutImage} alt="Spolupráca s mestom" width={800} height={600} className="object-cover" /><div className="absolute inset-0 bg-kosice-navy/20" /></div></div><div className="lg:w-1/2"><SectionHeading>{home.aboutHeading}</SectionHeading><h3 className="text-2xl font-bold text-white mb-6">{home.aboutTitle}</h3><p className="text-kosice-gray mb-6 leading-relaxed">{home.aboutDescription}</p><div className="grid grid-cols-2 gap-4 mb-10">{home.aboutValues.map((item) => <div key={item} className="flex items-center text-white font-medium p-3 bg-white/5 rounded-lg border border-white/10"><div className="w-2 h-2 bg-kosice-yellow rounded-full mr-3" />{item}</div>)}</div><p className="text-kosice-gray italic text-sm border-l-2 border-kosice-yellow pl-4">{home.aboutQuote}</p></div></div></div></section><Footer />
  </main>;
}
