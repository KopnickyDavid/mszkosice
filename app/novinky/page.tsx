import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import { readStore } from '../lib/contentStore';

export const metadata: Metadata = {
  title: 'Novinky',
  description: 'Novinky o činnosti MSZ Košice.',
};

export default async function NewsPage() {
  const store = await readStore();

  return (
    <main className="min-h-screen bg-kosice-navy font-inter">
      <Navbar />
      <section className="pt-32 pb-12 px-4 max-w-6xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-black font-montserrat text-white uppercase mb-4">Novinky</h1>
        <p className="text-kosice-gray max-w-2xl">Naše články, aktuality a dôležité informácie s fotkami priamo pri jednotlivých novinkách.</p>
      </section>

      <section className="pb-28 px-4 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {store.news.length === 0 && <p className="text-kosice-gray">Zatiaľ bez aktualít.</p>}
          {store.news.map((item) => (
            <article key={item.id} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              {item.images && item.images.length > 0 && (
                <div className="mb-4 rounded-xl border border-white/10 overflow-hidden bg-kosice-dark/60">
                  <div className="relative w-full aspect-video">
                    <Image
                      src={item.images[item.coverImageIndex ?? 0] ?? item.images[0]}
                      alt={`Hlavná fotografia k novinke ${item.title}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                </div>
              )}
              <p className="text-kosice-gray/70 text-xs uppercase tracking-wider mb-2">{new Date(item.publishedAt).toLocaleDateString('sk-SK')}</p>
              <h2 className="text-2xl font-bold text-white mb-3 font-montserrat">{item.title}</h2>
              <p className="text-kosice-gray mb-5">{item.summary}</p>
              <Link href={`/novinky/${item.slug}`} className="text-kosice-yellow font-semibold hover:underline">
                Čítať viac
              </Link>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
