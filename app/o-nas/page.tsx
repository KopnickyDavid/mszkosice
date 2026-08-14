import Image from "next/image";
import {
  Users,
  Award,
  Shield,
  Trophy,
  Palette,
  Bus,
  Megaphone,
  Calendar,
  CheckCircle2,
  Star,
} from "lucide-react";
import heroImage from "@/app/hero.jpg";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Kto vlastne sme?",
  description:
    "Spoznajte našu víziu a cestu MSZ 2025/2026. Od založenia po prvé zasadnutie na Magistráte.",
};
const SectionHeading = ({
  children,
  centered = false,
}: {
  children: React.ReactNode;
  centered?: boolean;
}) => (
  <div className={`mb-10 md:mb-16 ${centered ? "text-center" : "text-left"}`}>
    <h2 className="text-3xl md:text-5xl font-bold font-montserrat text-white mb-4 relative inline-block">
      {children}
      <span className="block h-1.5 w-1/2 bg-kosice-yellow mt-2 rounded-full"></span>
    </h2>
  </div>
);

export default function AboutPage() {
  const timelineSteps = [
    {
      date: "10. októbra 2025",
      title: "Oficiálne založenie MSZ Košice",
      description:
        "Oficiálne založenie Mestského stredoškolského zastupiteľstva Košice ako občianskeho združenia.",
      icon: <Star className="text-kosice-yellow" size={20} />,
    },
    {
      date: "17. novembra 2025",
      title: "Podpis memoranda s mestom Košice",
      description:
        "Podpisanie memoranda o spolupráci medzi MSZ Košice a mestom Košice.",
      icon: <Star className="text-kosice-yellow" size={20} />,
    },
    {
      date: "22. januára 2026",
      title: "I. zasadnutie MSZ Košice",
      description:
        "Prvé oficiálne zasadnutie MSZ Košice za účasti zástupcov mesta a študentov.",
      icon: <CheckCircle2 className="text-kosice-yellow" size={20} />,
    },
  ];

  return (
    <main className="min-h-screen bg-kosice-navy font-inter selection:bg-kosice-yellow selection:text-kosice-navy">
      <Navbar />

      {/* --- HERO SECTION --- */}
      <section className="relative pt-24 pb-12 md:pt-32 md:pb-20 overflow-hidden">
        <div className="absolute top-0 right-0 w-full md:w-1/3 h-full bg-kosice-blue/10 rounded-full -translate-y-1/2"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <h1 className="text-4xl md:text-7xl font-black font-montserrat text-white mb-6 uppercase tracking-tight leading-tight">
            Kto vlastne <span className="text-kosice-yellow">sme?</span>
          </h1>
          <p className="text-lg md:text-2xl text-kosice-gray max-w-3xl mx-auto font-medium leading-relaxed">
            „Študenti pre Košice, Košice pre študentov“
          </p>
        </div>
      </section>

      {/* --- PRÍBEH MSZ --- */}
      <section className="py-12 md:py-20 border-y border-white/5 bg-kosice-dark/30">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading centered>Príbeh MSZ Košice: Ako sme zmenili hlas študentov v meste</SectionHeading>

          <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-2xl text-kosice-gray leading-relaxed">
            <p>Každá veľká vec sa začína jedným rozhovorom. Príbeh Mestského stredoškolského zastupiteľstva (MSZ) v Košiciach sa začal písať v roku 2023, keď náš zakladateľ Alex Báthory spolu so zástupcami študentských organizácií z iných miest stretol námestníčku primátora mesta Košice. Témou bolo zmysluplné zapojenie mládeže do diania v meste.</p>

            <p>Po sľubnom začiatku prišiel útlm, no iskru opätovne zapálila konferencia organizovaná priamo v Košiciach. Tam sme zachytili reálny a vážny záujem mesta o vytvorenie platformy pre študentov. Alex Báthory zostavil zakladajúci výbor, ktorý pomohol formovať platformu, ktorá dnes združuje stovku aktívnych študentov.</p>

            <p>Najdôležitejšou úlohou bolo navrhnúť systém zastupiteľstva, ktorý by bol pre študentov zrozumiteľný a zároveň vážny. Chceli sme, aby sa formálna práca prirodzene prepájala s neformálnou atmosférou a novými priateľstvami. Po doladení pravidiel sme finálnu podobu odprezentovali mestu a dohodli spoluprácu. Ako formu fungovania sme zvolili občianske združenie (OZ), aby sme mohli získavať externé zdroje na realizáciu projektov.</p>

            <p>Dňa 17. novembra sme so sklom mesta Košice slávnostne podpísali dohodu o spolupráci, založenú na princípoch úcty, partnerstva, otvorenosti a transparentnosti. Proces vyvrcholil 22. januára 2026 I. oficiálnym zasadnutím MSZ Košice za účasti zástupcov mesta a študentov. Odvtedy intenzívne spolupracujeme so samosprávou, školami a organizáciami pri zapájaní mladých ľudí do života mesta.</p>

            <p>Chcete vedieť, čo všetko odvtedy robíme? Všetky aktuálne informácie, úspechy a reportáže nájdete v sekcii <Link href="/novinky" className="text-kosice-yellow font-bold">Novinky</Link>.</p>
          </div>
        </div>
      </section>

      {/* --- VÍZIA A POSLANIE --- */}
      <section className="py-12 md:py-20 border-y border-white/5 bg-kosice-dark/30">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="relative order-2 lg:order-1">
            <Image
              src={heroImage}
              alt="Zasadnutie MSZ"
              className="rounded-2xl border border-white/10 w-full h-auto"
            />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading>Naša vízia</SectionHeading>
            <p className="text-kosice-gray text-base md:text-lg mb-8 leading-relaxed">
              Mestské stredoškolské zastupiteľstvo Košice je občianske
              združenie, ktoré tvorí platformu zameranú na zastupovanie záujmov
              mladých ľudí. Našou ambíciou je vytvárať moderné a inkluzívne
              mesto, kde mladí ľudia nie sú len divákmi, ale aktívnymi
              spolutvorcami.
            </p>
            <p className="text-kosice-gray text-base md:text-lg mb-8 leading-relaxed">
              Zároveň vytvárame priestor, v ktorom sa mladí ľudia učia, ako
              funguje samospráva a demokracia v praxi , získavajú skúsenosti s
              organizovaním podujatí, tímovou spoluprácou a komunikáciou s
              verejnými inštitúciami. MSZ je miestom, kde si členovia budujú
              zodpovednosť, líderské schopnosti, nové kontakty a stretávajú
              inšpiratívne osobnosti verejného života v meste Košice.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Transparentnosť", icon: <Shield size={20} /> },
                { label: "Spolupráca", icon: <Users size={20} /> },
                { label: "Kontinuita", icon: <Calendar size={20} /> },
                { label: "Rešpekt", icon: <Award size={20} /> },
              ].map((val) => (
                <div
                  key={val.label}
                  className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10 text-white font-semibold"
                >
                  <span className="text-kosice-yellow">{val.icon}</span>
                  {val.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- FANCY TIMELINE --- */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6">
          <SectionHeading centered>Cesta MSZ 2025/2026</SectionHeading>

          <div className="relative mt-12 md:mt-20">
            {/* Vertikálna čiara - Adjusted for mobile (moved to left) */}
            <div className="absolute left-6 md:left-1/2 -translate-x-1/2 top-0 bottom-0 w-1 bg-white/20"></div>

            {timelineSteps.map((step, index) => (
              <div
                key={index}
                className={`relative flex items-center justify-between mb-12 md:mb-24 w-full ${index % 2 !== 0 ? "md:flex-row-reverse" : ""}`}
              >
                <div className="hidden md:block w-[45%]"></div>

                {/* Bod na osi */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-10 h-10 md:w-12 md:h-12 bg-kosice-navy border-4 border-kosice-yellow rounded-full flex items-center justify-center z-20">
                  {step.icon}
                </div>

                {/* Obsah */}
                <div className="w-full md:w-[45%] pl-16 md:pl-0">
                  <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-2xl transition-colors duration-200">
                    <span className="text-kosice-yellow font-black text-xs md:text-sm uppercase tracking-widest block mb-2">
                      {step.date}
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold text-white mb-3 font-montserrat">
                      {step.title}
                    </h3>
                    <p className="text-kosice-gray text-sm md:text-base leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- KOMISIE / ŠTRUKTÚRA --- */}
      <section className="py-16 md:py-24 bg-kosice-dark/50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <SectionHeading centered>Naša Štruktúra</SectionHeading>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {[
              {
                title: "Predsedníctvo",
                icon: <Users />,
                desc: "Strategické riadenie a koordinácia všetkých aktivít.",
              },
              {
                title: "Komisia pre Šport",
                icon: <Trophy />,
                desc: "Rozvoj športu, podpora pohybu mládeže a vytváranie príležitostí na aktívne trávenie voľného času.",
              },
              {
                title: "Komisia pre Kultúru",
                icon: <Palette />,
                desc: "Prepájanie generácií a organizovanie kultúrnych podujatí.",
              },
              {
                title: "Komisia pre Dopravu a Infrastruktúru",
                icon: <Bus />,
                desc: "Zlepšovanie mobility študentov, bezpečnosti dochádzania, kvality verejného priestoru a podpory udržateľného životného prostredia z pohľadu mládeže v meste Košice.",
              },
              {
                title: "Sekcia pre PR a komunikáciu",
                icon: <Megaphone />,
                desc: "Sekcia zabezpečuje strategickú komunikáciu, mediálnu prezentáciu, správu komunikačných kanálov a budovanie povedomia o činnosti MSZ medzi študentmi a verejnosťou.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 md:p-8 bg-kosice-navy border border-white/10 rounded-3xl transition-colors duration-200"
              >
                <div className="w-12 h-12 md:w-14 md:h-14 bg-kosice-yellow/10 rounded-2xl flex items-center justify-center text-kosice-yellow mb-6">
                  {item.icon}
                </div>
                <h4 className="text-lg md:text-xl font-bold text-white mb-3 font-montserrat">
                  {item.title}
                </h4>
                <p className="text-kosice-gray text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
