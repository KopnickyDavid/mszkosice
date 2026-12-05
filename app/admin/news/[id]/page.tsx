import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateNewsAction } from '../../actions';
import { requireAdmin } from '@/app/lib/adminAuth';
import { getNewsById } from '@/app/lib/contentStore';
import { formatLocalDateTime } from '@/app/lib/datetime';
import NewsImagesEditor from '../news-images-editor';

type Params = { type?: string; message?: string };

const fieldClass =
  'w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy';

export default async function AdminNewsEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Params> | Params;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = await getNewsById(id);
  if (!item) notFound();

  const query = (await searchParams) ?? {};
  const existing = item.imageKeys.map((key, index) => ({ key, url: item.images[index] }));

  return (
    <main className="min-h-screen bg-kosice-navy px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-black font-montserrat text-white uppercase mb-2">Admin • Upraviť novinku</h1>
        <p className="text-kosice-gray mb-8">Adresa článku zostáva rovnaká: /novinky/{item.slug}</p>

        {query.message && (
          <p
            role="alert"
            className={`mb-6 text-sm rounded-lg px-4 py-3 border ${
              query.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {query.message}
          </p>
        )}

        {/* key forces a fresh form (and photo list) after each successful save */}
        <form key={`${item.id}-${item.imageKeys.join(',')}-${item.publishedAt}`} action={updateNewsAction} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 mb-8">
          <input type="hidden" name="id" value={item.id} />
          <div className="space-y-1">
            <label htmlFor="edit-news-title" className="block text-sm text-kosice-gray">Nadpis článku</label>
            <input id="edit-news-title" name="title" defaultValue={item.title} required className={fieldClass} />
          </div>
          <div className="space-y-1">
            <label htmlFor="edit-news-summary" className="block text-sm text-kosice-gray">Krátky úvod</label>
            <textarea id="edit-news-summary" name="summary" defaultValue={item.summary} required className={`${fieldClass} min-h-24`} />
          </div>
          <div className="space-y-1">
            <label htmlFor="edit-news-publishedAt" className="block text-sm text-kosice-gray">Dátum publikácie</label>
            <input id="edit-news-publishedAt" name="publishedAt" type="datetime-local" defaultValue={formatLocalDateTime(item.publishedAt)} className={fieldClass} />
          </div>
          <div className="space-y-1">
            <label htmlFor="edit-news-content" className="block text-sm text-kosice-gray">Text článku</label>
            <textarea id="edit-news-content" name="content" defaultValue={item.content} required className={`${fieldClass} min-h-60`} />
          </div>
          <NewsImagesEditor existing={existing} coverIndex={item.coverImageIndex ?? 0} />
          <button className="px-5 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy">
            Uložiť zmeny
          </button>
        </form>

        <div className="flex gap-4">
          <Link href="/admin/news" className="text-kosice-yellow hover:underline">← Späť na novinky</Link>
          <Link href={`/novinky/${item.slug}`} className="text-kosice-yellow hover:underline">Zobraziť článok</Link>
        </div>
      </div>
    </main>
  );
}
