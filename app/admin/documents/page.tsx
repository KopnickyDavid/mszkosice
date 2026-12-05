import Link from 'next/link';
import { createDocumentAction, deleteDocumentAction } from '../actions';
import { requireAdmin } from '@/app/lib/adminAuth';
import { readStore } from '@/app/lib/contentStore';
import ConfirmSubmitButton from '../confirm-submit-button';

const typeLabels = {
  statut: 'Štatút',
  uznesenie: 'Uznesenie',
  iny: 'Iné',
};

export default async function AdminDocumentsPage({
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
        <h1 className="text-3xl font-black font-montserrat text-white uppercase mb-2">Admin • Dokumenty</h1>
        <p className="text-kosice-gray mb-8">Nahrávanie dokumentov (napr. štatút, uznesenia).</p>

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

        <form action={createDocumentAction} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 mb-8">
          <div>
            <label htmlFor="document-title" className="block text-sm text-kosice-gray mb-1">Názov dokumentu</label>
            <input id="document-title" name="title" required className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white" />
          </div>

          <div>
            <label htmlFor="document-type" className="block text-sm text-kosice-gray mb-1">Typ</label>
            <select id="document-type" name="type" defaultValue="uznesenie" className="w-full px-4 py-3 bg-kosice-navy border border-white/20 rounded-lg text-white">
              <option value="statut">Štatút</option>
              <option value="uznesenie">Uznesenie</option>
              <option value="iny">Iné</option>
            </select>
          </div>

          <div>
            <label htmlFor="document-file" className="block text-sm text-kosice-gray mb-1">Súbor (PDF, DOC, DOCX, max 10 MB)</label>
            <input id="document-file" name="file" type="file" required accept=".pdf,.doc,.docx" className="w-full text-sm text-kosice-gray" />
          </div>

          <button className="px-5 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg">Nahrať dokument</button>
        </form>

        <div className="space-y-3">
          {store.documents.length === 0 && <p className="text-kosice-gray">Zatiaľ bez dokumentov.</p>}
          {store.documents.map((item) => (
            <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
              <div>
                <p className="text-white font-semibold">{item.title}</p>
                <p className="text-kosice-gray text-sm">
                  {typeLabels[item.type]} • {new Date(item.createdAt).toLocaleDateString('sk-SK')}
                </p>
                <a href={item.fileUrl} target="_blank" rel="noreferrer" className="text-kosice-yellow text-sm hover:underline">
                  Otvoriť dokument
                </a>
              </div>
              <form action={deleteDocumentAction}>
                <input type="hidden" name="id" value={item.id} />
                <ConfirmSubmitButton confirmMessage={`Naozaj chcete zmazať dokument ${item.title}?`} className="px-4 py-2 border border-red-400/50 text-red-300 rounded-lg">Zmazať</ConfirmSubmitButton>
              </form>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-4">
          <Link href="/admin" className="text-kosice-yellow hover:underline">← Dashboard</Link>
          <Link href="/dokumenty" className="text-kosice-yellow hover:underline">Verejná sekcia dokumentov</Link>
        </div>
      </div>
    </main>
  );
}
