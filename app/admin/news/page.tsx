import Link from 'next/link';
import { createNewsAction, deleteNewsAction } from '../actions';
import { requireAdmin } from '@/app/lib/adminAuth';
import { readStore } from '@/app/lib/contentStore';
import NewsImagesPicker from './news-images-picker';
import ConfirmSubmitButton from '../confirm-submit-button';

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string; message?: string }> | { type?: string; message?: string };
}) {
  await requireAdmin();
  const store = await readStore();
  const params = (await searchParams) ?? {};
  const message = params.message;
  const type = params.type;

  return (
    <main className="min-h-screen bg-kosice-navy px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-black font-montserrat text-white uppercase mb-2">Admin • Novinky</h1>
        <p className="text-kosice-gray mb-8">Publikovanie a úprava článkov: nadpis, text a voliteľne viac fotiek.</p>

        {message && (
          <div
            className={`mb-6 text-sm rounded-lg px-4 py-3 border ${
              type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {message}
          </div>
        )}

        <form action={createNewsAction} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 mb-8">
          <div className="space-y-1">
            <label htmlFor="news-title" className="block text-sm text-kosice-gray">Nadpis článku</label>
            <input id="news-title" name="title" placeholder="Nadpis článku" required className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy" />
          </div>
          <div className="space-y-1">
            <label htmlFor="news-summary" className="block text-sm text-kosice-gray">Krátky úvod</label>
            <textarea id="news-summary" name="summary" placeholder="Krátky úvod" required className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white min-h-24 focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy" />
          </div>
          <div className="space-y-1">
            <label htmlFor="news-publishedAt" className="block text-sm text-kosice-gray">Dátum publikácie (voliteľné)</label>
            <input id="news-publishedAt" name="publishedAt" type="datetime-local" className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy" />
          </div>
          <div className="space-y-1">
            <label htmlFor="news-content" className="block text-sm text-kosice-gray">Text článku</label>
            <textarea id="news-content" name="content" placeholder="Text článku" required className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white min-h-40 focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy" />
          </div>
          <NewsImagesPicker />
          <button className="px-5 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy">Publikovať článok</button>
        </form>

        <div className="space-y-3">
          {store.news.length === 0 && <p className="text-kosice-gray">Zatiaľ bez noviniek.</p>}
          {store.news.map((item) => (
            <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-3">
              <div>
                <p className="text-white font-semibold">{item.title}</p>
                <p className="text-kosice-gray text-sm mt-1">{item.summary}</p>
                <p className="text-kosice-gray/80 text-xs mt-2">Fotky: {item.images?.length ?? 0}</p>
                <p className="text-kosice-gray/70 text-xs mt-2">{new Date(item.publishedAt).toLocaleDateString('sk-SK')}</p>
              </div>
              <div className="flex gap-4">
                <Link href={`/admin/news/${item.id}`} className="text-kosice-yellow text-sm font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy rounded">Upraviť</Link>
                <Link href={`/novinky/${item.slug}`} className="text-kosice-yellow text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy rounded">Zobraziť</Link>
                <form action={deleteNewsAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <ConfirmSubmitButton confirmMessage="Naozaj chcete zmazať túto novinku? Skopírujte alebo zálohujte obsah pred zmazaním." className="text-red-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy rounded">Zmazať</ConfirmSubmitButton>
                </form>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-4">
          <Link href="/admin" className="text-kosice-yellow hover:underline">← Dashboard</Link>
          <Link href="/novinky" className="text-kosice-yellow hover:underline">Verejné novinky</Link>
        </div>
      </div>
    </main>
  );
}
