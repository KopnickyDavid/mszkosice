import { User, School, GraduationCap, Users } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import type { Metadata } from "next";
import Link from "next/link";
import alexBathoryPhoto from "../../public/Images/Alex-Baathory.msz.jpg";
import michalStrukPhoto from "../../public/Images/Michal-Struk.jpg";
import msz1Photo from "../../public/Images/MSZ1.jpg";
import sharaIliskovaPhoto from "../../public/Images/Shara-Iliskova.jpg";
import msz2Photo from "../../public/Images/MSZ2.jpg";
import msz3Photo from "../../public/Images/MSZ3.jpg";
import ms4Photo from "../../public/Images/MS4.jpg";
import ms5Photo from "../../public/Images/david-kopnicky.jpg";
// ✅ Metadata stays here because this is a Server Component
export const metadata: Metadata = {
  title: "Kto za tým stojí?",
  description:
    "Zoznam členov predsedníctva a zapojených stredných škôl v meste Košice.",
};

type LeadershipMember = {
  role: string;
  name: string;
  photo?: StaticImageData;
};

const MemberCard = ({ role, name, photo }: LeadershipMember) => (
  <div className="group relative bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-kosice-yellow/50 transition-colors duration-200">
    <div className="aspect-3/4 bg-kosice-dark/50 relative overflow-hidden flex items-center justify-center border-b border-white/5">
      {photo ? (
        <Image
          src={photo}
          alt={name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          placeholder="blur"
          className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <User
          size={64}
          className="text-white/10 group-hover:text-kosice-yellow/20 transition-colors"
        />
      )}
      <div className="absolute inset-0 bg-kosice-navy/20"></div>
    </div>
    <div className="p-6">
      <p className="text-kosice-yellow font-bold text-xs uppercase tracking-widest mb-1">
        {role}
      </p>
      <h3 className="text-white text-xl font-bold font-montserrat">{name}</h3>
    </div>
  </div>
);

const SchoolCard = ({ name, address }: { name: string; address?: string }) => (
  <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group">
    <div className="w-12 h-12 bg-kosice-navy rounded-lg flex items-center justify-center border border-white/10 group-hover:border-kosice-blue transition">
      <School className="text-kosice-blue" size={24} />
    </div>
    <div className="flex flex-col">
      <span className="text-white font-medium text-sm md:text-base leading-tight">
        {name}
      </span>
      {address && (
        <span className="text-kosice-gray text-xs mt-1">{address}</span>
      )}
    </div>
  </div>
);

export default function MembersPage() {
  const leadership: LeadershipMember[] = [
    {
      role: "Predseda",
      name: "Alex Bathory",
      photo: alexBathoryPhoto,
    },
    { role: "Podpredseda 1", name: "Dávid Kopnický", photo: ms5Photo },
    {
      role: "Podpredseda 2",
      name: "Michal Struk",
      photo: michalStrukPhoto,
    },
    { role: "Zástupca poslancov v predsedníctve 1", name: "Samuel Chihada" },
    {
      role: "Zástupkyňa poslancov v predsedníctve 2",
      name: "Matilda Dittelova",
    },
    {
      role: "Komisár pre dopravu a infraštruktúru",
      name: "Juraj Koterle",
      photo: msz1Photo,
    },
    {
      role: "Komisárka pre kultúru",
      name: "Shara Ilišková",
      photo: sharaIliskovaPhoto,
    },
    {
      role: "Komisár pre šport",
      name: "Marián Gurega",
      photo: msz2Photo,
    },
    { role: "Riaditeľka PR a komunikácie", name: "Aurora Uhríková" },
    { role: "Riaditeľka projektového riadenia", name: "Tatiana Holingová" },
    { role: "Kontrolór", name: "Martin Markovič", photo: msz3Photo },
    {
      role: "Riaditeľ techniky a logistiky",
      name: "Ján Lazar",
      photo: ms4Photo,
    },
  ];

  const schools = [
    { name: "Evanjelické gymnázium J. A. Komenského", address: "Škultétyho 10" },
    { name: "Gymnázium, Alejová 1", address: "Alejová 1" },
    { name: "Gymnázium Milana Rastislava Štefánika", address: "Nám. L. Novomeského 4" },
    { name: "Gymnázium Park mládeže", address: "Park mládeže 5" },
    { name: "Gymnázium, Poštová 9", address: "Poštová 9" },
    { name: "Gymnázium sv. Tomáša Akvinského", address: "Zbrojničná 3" },
    { name: "Gymnázium Šrobárova 1", address: "Šrobárova 1" },
    { name: "Gymnázium, Trebišovská 12", address: "Trebišovská 12" },
    { name: "Hotelová akadémia", address: "Južná trieda 10" },
    { name: "Obchodná akadémia Polárna", address: "Polárna 1" },
    { name: "Obchodná akadémia, Watsonova 61", address: "Watsonova 61" },
    { name: "Premonštrátske gymnázium", address: "Kováčska 28" },
    { name: "SOŠ beauty služieb", address: "Gemerská 1" },
    { name: "SPŠ elektrotechnická", address: "Komenského 44" },
    { name: "Stredná odborná škola automobilová", address: "Moldavská cesta 2" },
    { name: "Stredná odborná škola priemyselných technológií", address: "Učňovská 5" },
    { name: "Stredná odborná škola technická", address: "Kukučínova 23" },
    { name: "Stredná odborná škola veterinárna", address: "Nám. mladých poľnohospodárov 2" },
    { name: "Stredná odborná škola železničná", address: "Palackého 14" },
    { name: "Stredná priemyselná škola dopravná", address: "Hlavná 113" },
    { name: "Stredná priemyselná škola stavebná a geodetická", address: "Lermontovova 1" },
    { name: "Stredná priemyselná škola strojnícka", address: "Komenského 2" },
    { name: "Stredná športová škola", address: "Trieda SNP 104" },
    { name: "Stredná zdravotnícka škola", address: "Moyzesova 17" },
    { name: "Stredná zdravotnícka škola sv. Alžbety", address: "Mäsiarska 25" },
    { name: "Súkromná škola umeleckého priemyslu filmová", address: "Petzvalova 2" },
    { name: "Súkromná SOŠ ekonomická Košická Akadémia", address: "Tajovského 15" },
    { name: "Súkromná stredná odborná škola ekonomicko-technická", address: "Postupimská 37" },
    { name: "Súkromná stredná odborná škola pedagogická a sociálna", address: "Požiarnická 1" },
    { name: "Súkromná stredná športová škola", address: "Užhorodská 39" },
    { name: "Súkromné gymnázium FUTURUM", address: "Moyzesova 5" },
    { name: "Súkromné gymnázium Katkin park", address: "Katkin park 2" },
    { name: "Súkromné hudobno-dramatické konzervatórium", address: "Požiarnická 1" },
    { name: "Škola umeleckého priemyslu Jakobyho 15", address: "Jakobyho 15" },
  ];

  return (
    <main className="min-h-screen bg-kosice-navy font-inter">
      <Navbar />
      <section className="relative pt-32 pb-16 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-kosice-blue/5 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-kosice-yellow/10 border border-kosice-yellow/20 text-kosice-yellow text-xs font-bold uppercase tracking-widest mb-6">
            <Users size={14} /> Tím MSZ Košice
          </div>
          <h1 className="text-5xl md:text-7xl font-black font-montserrat text-white mb-6">
            Kto za tým <span className="text-kosice-yellow">stojí?</span>
          </h1>
          <p className="text-kosice-gray max-w-2xl mx-auto text-lg">
            Spoznajte vedenie a členské školy, ktoré spoločne tvoria lepšie
            Košice pre mladých.
          </p>
        </div>
      </section>

      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 mb-12">
            <h2 className="text-3xl font-bold font-montserrat text-white">
              Predsedníctvo
            </h2>
            <div className="h-px grow bg-white/20"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {leadership.map((member, index) => (
              <MemberCard
                key={index}
                role={member.role}
                name={member.name}
                photo={member.photo}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-kosice-dark/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-montserrat text-white mb-4">
              Zapojené školy
            </h2>
            <p className="text-kosice-gray">
              Zastupujeme študentov z celého mesta.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {schools.map((school, index) => (
              <SchoolCard
                key={index}
                name={school.name}
                address={school.address}
              />
            ))}
            <div className="flex items-center gap-4 p-4 bg-kosice-yellow/5 border border-kosice-yellow/20 rounded-xl hover:bg-kosice-yellow/10 transition-all border-dashed">
              <div className="w-12 h-12 bg-kosice-yellow/20 rounded-lg flex items-center justify-center border border-kosice-yellow/30">
                <GraduationCap className="text-kosice-yellow" size={24} />
              </div>
              <div className="flex flex-col">
                <span className="text-white font-bold text-sm">
                  Tvoja škola tu chýba?
                </span>
                <Link
                  href="/kontakt"
                  className="text-kosice-yellow text-xs font-bold hover:underline text-left"
                >
                  NAPÍŠ NÁM
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
