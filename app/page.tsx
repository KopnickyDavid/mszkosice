import Image from "next/image";
import type { Metadata } from "next";
import { ChevronRight, Bus, Palette, Trophy, Megaphone } from "lucide-react";
import heroImage from "../app/hero.jpg"; // Fotka zo sály
import podpisImage from "../app/podpis.jpg"; // Fotka zo sály
import Navbar from "./components/navbar";
import Link from "next/link";
import Footer from "./components/footer";
const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-3xl md:text-4xl font-bold font-montserrat text-white mb-8 relative inline-block">
    {children}
    <span className="block h-1 w-1/2 bg-kosice-yellow mt-2 rounded-full"></span>
  </h2>
);
export const metadata: Metadata = {
  title: "Hlas mladých v Košiciach",
  description:
    "Naše priority pre rok 2025/2026: Šport, Kultúra, Doprava a PR komunikácia.",
};
export default function Home() {
  return (
    <main className="min-h-screen flex flex-col font-inter selection:bg-kosice-yellow selection:text-kosice-navy">
      {/*  NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={heroImage}
            alt="Hlas mladých v Košiciach"
            fill
            className="object-cover brightness-[0.45]"
            priority
          />
          <div className="absolute inset-0 bg-kosice-navy/45" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-16">
          <div className="inline-block px-4 py-1.5 mb-8 border border-kosice-yellow/40 rounded-full bg-kosice-navy/70 text-kosice-yellow text-sm font-bold tracking-widest uppercase">
            Oficiálna stránka zastupiteľstva
          </div>

          <h1 className="text-6xl md:text-8xl font-black font-montserrat text-white leading-[1.05] mb-8 tracking-tight">
            Hlas mladých <br />
            <span className="relative inline-block mt-4">
              <span className="text-kosice-yellow">v Košiciach</span>
              <span className="absolute -bottom-4 left-0 w-full h-1.5 bg-kosice-yellow rounded-full"></span>
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-white mb-12 max-w-2xl mx-auto font-semibold leading-relaxed">
            „Študenti pre Košice, Košice pre študentov&quot;
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link
              href="https://forms.gle/aGPpSPPQGxKFhVZ48"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-10 py-4 bg-kosice-yellow text-kosice-navy font-black text-lg rounded-xl hover:bg-yellow-400 transition-colors uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
            >
              PRIDAJ SA K NÁM
            </Link>
            <Link
              href="/kontakt"
              className="group inline-flex items-center gap-2 px-10 py-4 border-2 border-white text-white font-bold text-lg rounded-xl bg-kosice-navy/60 hover:bg-white hover:text-kosice-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
            >
              Napíš nám podnet
              <ChevronRight
                size={20}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. KĽÚČOVÉ PILIERE / KOMISIE */}
      <section className="py-24 bg-kosice-navy relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <SectionHeading>Naše priority pre rok 2025/2026</SectionHeading>
            <p className="text-kosice-gray max-w-2xl mx-auto mt-4">
              Zameriavame sa na kľúčové oblasti, ktoré priamo ovplyvňujú
              každodenný život stredoškolákov v našom meste.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Šport */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-kosice-yellow/50 transition group">
              <Trophy className="text-kosice-blue w-10 h-10 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2 font-montserrat text-balance">
                Šport a zdravý životný štýl
              </h3>
              <p className="text-kosice-gray text-sm leading-relaxed">
                Rozvoj športu, podpora pohybu mládeže a vytváranie príležitostí
                na aktívne trávenie voľného času.
              </p>
            </div>

            {/* Kultúra */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-kosice-yellow/50 transition group">
              <Palette className="text-kosice-yellow w-10 h-10 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2 font-montserrat">
                Kultúra a kreativita
              </h3>
              <p className="text-kosice-gray text-sm leading-relaxed">
                Prepájanie generácií, organizácia podujatí a rozvoj tvorivosti
                študentov v meste.
              </p>
            </div>

            {/* Doprava */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-kosice-yellow/50 transition group">
              <Bus className="text-kosice-blue w-10 h-10 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2 font-montserrat text-balance">
                Doprava a verejný priestor
              </h3>
              <p className="text-kosice-gray text-sm leading-relaxed">
                Zlepšovanie mobility študentov, bezpečnosti dochádzania, kvality
                verejného priestoru a podpory udržateľného životného prostredia
                z pohľadu mládeže v meste Košice.
              </p>
            </div>

            {/* PR */}
            <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-kosice-yellow/50 transition group">
              <Megaphone className="text-kosice-yellow w-10 h-10 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2 font-montserrat">
                PR a komunikácia
              </h3>
              <p className="text-kosice-gray text-sm leading-relaxed">
                Sekcia zabezpečuje strategickú komunikáciu, mediálnu
                prezentáciu, správu komunikačných kanálov a budovanie povedomia
                o činnosti MSZ medzi študentmi a verejnosťou.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. O NÁS / VÍZIA */}
      <section className="py-24 bg-kosice-dark border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 relative">
              <div className="relative rounded-2xl overflow-hidden border border-white/10">
                <Image
                  src={podpisImage}
                  alt="Spolupráca s mestom"
                  width={800}
                  height={600}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-kosice-navy/20"></div>
              </div>
            </div>

            <div className="lg:w-1/2">
              <SectionHeading>Kto sme?</SectionHeading>
              <h3 className="text-2xl font-bold text-white mb-6">
                Platforma pre participáciu mladých na dianí v meste
              </h3>
              <p className="text-kosice-gray mb-6 leading-relaxed">
                Mestské stredoškolské zastupiteľstvo Košice je občianske
                združenie, ktoré úzko spolupracuje s mestom Košice a jeho
                predstaviteľmi. Sme platformou, ktorá sprostredkúva hlas
                študentov v otázkach vzdelávania, športu a každodenného života v
                meste.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-10">
                {["Transparentnosť", "Spolupráca", "Kontinuita", "Rešpekt"].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center text-white font-medium p-3 bg-white/5 rounded-lg border border-white/10"
                    >
                      <div className="w-2 h-2 bg-kosice-yellow rounded-full mr-3"></div>
                      {item}
                    </div>
                  ),
                )}
              </div>

              <p className="text-kosice-gray italic text-sm border-l-2 border-kosice-yellow pl-4">
                Naším cieľom je, aby študenti mali istotu, že ich hlas je
                vypočutý pri formovaní mestských politík a rozhodnutí.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FOOTER */}
      <Footer />
    </main>
  );
}
