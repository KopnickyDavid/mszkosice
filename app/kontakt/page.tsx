import { Mail, MapPin, Instagram, MessageSquare } from "lucide-react";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import type { Metadata } from "next";
import ContactForm from "./contactform";
export const metadata: Metadata = {
  title: "Kontaktujte nás",
  description:
    "Máte podnet na zlepšenie mesta? Napíšte nám správu alebo nás navštívte na Magistráte mesta Košice.",
};
export default function ContactPage() {
  return (
    <main className="min-h-screen bg-kosice-navy font-inter">
      <Navbar />

      {/* --- HERO SEKICA --- */}
      <section className="relative pt-32 pb-12 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-full bg-kosice-yellow/5 rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-black font-montserrat text-white mb-6 uppercase tracking-tight">
            Budujeme <span className="text-kosice-yellow">spojenia</span>
          </h1>
          <p className="text-kosice-gray max-w-2xl mx-auto text-lg">
            Máš nápad na projekt, podnet na zlepšenie mesta alebo sa chceš stať
            súčasťou nášho tímu? Napíš nám.
          </p>
        </div>
      </section>

      {/* --- KONTAKTNÝ BLOK --- */}
      <section className="py-16 pb-32">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* 1. INFO STRANA */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold font-montserrat text-white mb-6">
                  Kde nás nájdeš?
                </h2>
                <div className="space-y-6">
                  {/* Email */}
                  <div className="flex items-start gap-5 group">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-kosice-yellow transition-colors duration-200">
                      <Mail size={24} />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">
                        E-mailová adresa
                      </p>
                      <a
                        href="mailto:msz.kosice@gmail.com"
                        className="text-white text-lg font-medium hover:text-kosice-yellow transition-colors"
                      >
                        msz.kosice@gmail.com
                      </a>
                    </div>
                  </div>

                  {/* Adresa */}
                  <div className="flex items-start gap-5 group">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-kosice-blue transition-colors duration-200">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">
                        Sídlo
                      </p>
                      <p className="text-white text-lg font-medium leading-relaxed">
                        Magistrát mesta Košice
                        <br />
                        Trieda SNP 48/A, 040 11 Košice
                      </p>
                    </div>
                  </div>

                  {/* Instagram */}
                  <div className="flex items-start gap-5 group">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-pink-500 transition-colors duration-200">
                      <Instagram size={24} />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">
                        Sociálne siete
                      </p>
                      <a
                        href="https://www.instagram.com/msz.kosice/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white text-lg font-medium hover:text-pink-500 transition-colors"
                      >
                        @msz.kosice
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* MAPA (Placeholder pre fancy vizuál) */}
              <div className="relative w-full h-64 rounded-3xl overflow-hidden border border-white/10">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4490.4090168056255!2d21.230850677689542!3d48.71417447131308!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x473ee040bd9c6b8d%3A0x78b0d85483bbea94!2sMagistr%C3%A1t%20mesta%20Ko%C5%A1ice!5e1!3m2!1ssk!2ssk!4v1769355194740!5m2!1ssk!2ssk"
                  title="Mapa sídla Magistrátu mesta Košice"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            {/* 2. FORMULÁR STRANA */}
            <div className="bg-white/5 border border-white/10 p-8 md:p-12 rounded-4xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <MessageSquare size={120} className="text-white" />
              </div>

              <h3 className="text-2xl font-bold font-montserrat text-white mb-8 relative z-10">
                Napíšte nám správu
              </h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
