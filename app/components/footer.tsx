'use client';
import { Instagram, Mail, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import mszlogo from "@/app/mszlogo.png";

export default function Footer() {
    return (
       <footer id="kontakt" className="bg-kosice-dark pt-20 pb-10 border-t border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5 pointer-events-none">
           <div className="grid grid-cols-6 gap-2 p-10">
             {[...Array(24)].map((_, i) => (
               <div key={i} className={`w-4 h-4 ${i % 3 === 0 ? 'bg-kosice-yellow' : 'bg-kosice-blue'}`}></div>
             ))}
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-25 h-25 rounded-full border border-kosice-yellow overflow-hidden relative">
                   <Image src={mszlogo} alt="Logo" fill className="object-cover" />
                </div>
                <h4 className="text-xl font-bold font-montserrat text-white">MSZ <span className="text-kosice-yellow">KOŠICE</span></h4>
              </div>
              <p className="text-kosice-gray max-w-sm mb-6 text-sm leading-relaxed">
                Tvoríme moderné, inkluzívne a priateľské mesto pre všetky generácie, v ktorom mladí ľudia aktívne spoluvytvárajú budúcnosť.
              </p>
            </div>

            <div>
              <h5 className="text-white font-bold mb-4 font-montserrat uppercase tracking-wider text-sm">Rýchle odkazy</h5>
              <ul className="space-y-3 text-sm text-kosice-gray">
                <li><Link href="/o-nas" className="hover:text-kosice-yellow transition">O nás</Link></li>
                <li><Link href="/clenovia" className="hover:text-kosice-yellow transition">Členovia</Link></li>
                <li><Link href="/dokumenty" className="hover:text-kosice-yellow transition">Dokumenty</Link></li>
                <li><Link href="/novinky" className="hover:text-kosice-yellow transition">Novinky</Link></li>
                <li><Link href="/kalendar" className="hover:text-kosice-yellow transition">Kalendár</Link></li>
                <li><Link href="/kontakt" className="hover:text-kosice-yellow transition">Máš podnet?</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="text-white font-bold mb-4 font-montserrat uppercase tracking-wider text-sm">Kontakt</h5>
              <ul className="space-y-4 text-sm text-kosice-gray">
                <li className="flex items-center gap-3">
                  <Mail size={16} className="text-kosice-yellow" />
                  <a href="mailto:msz.kosice@gmail.com" className="hover:text-white transition">msz.kosice@gmail.com</a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={16} className="text-kosice-yellow mt-1" />
                  <span>Magistrát mesta Košice<br/>Trieda SNP 48/A</span>
                </li>
                <li className="flex items-center gap-4 mt-2">
                  <a href="https://www.instagram.com/msz.kosice/" target="_blank" rel="noopener noreferrer" aria-label="Instagram profil MSZ Košice" className="p-2.5 bg-white/5 rounded-lg hover:bg-kosice-yellow hover:text-kosice-navy transition border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-dark">
                    <Instagram size={20} />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-widest text-kosice-gray/40">
            <p>&copy; {new Date().getFullYear()} Mestské stredoškolské zastupiteľstvo Košice</p>
            <p className="mt-2 md:mt-0">by MSZ</p>
          </div>
        </div>
      </footer>
    )
}