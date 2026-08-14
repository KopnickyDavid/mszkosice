import type { Metadata } from 'next';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import { readStore } from '../lib/contentStore';

export const metadata: Metadata = {
  title: 'Dokumenty',
  description: 'Štatút, uznesenia a ďalšie dokumenty MSZ Košice.',
};

const labels = {
  statut: 'Štatút',
  uznesenie: 'Uznesenie',
  iny: 'Iné',
};

export default async function DocumentsPage() {
  const store = await readStore();

  return (
    <main className="min-h-screen bg-kosice-navy font-inter">
      <Navbar />
      <section className="pt-32 pb-12 px-4 max-w-6xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-black font-montserrat text-white uppercase mb-4">
          Dokumenty
        </h1>
        
      </section>

      <section className="pb-28 px-4 max-w-6xl mx-auto">
        <div className="space-y-4">
          {store.documents.length === 0 && <p className="text-kosice-gray">Zatiaľ nie sú pridané žiadne dokumenty.</p>}
          {store.documents.map((item) => (
            <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-white font-semibold">{item.title}</p>
                <p className="text-kosice-gray text-sm mt-1">
                  {labels[item.type]} • {new Date(item.createdAt).toLocaleDateString('sk-SK')}
                </p>
              </div>
              <a
                href={item.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg w-fit"
              >
                Otvoriť
              </a>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
