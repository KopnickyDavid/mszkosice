import Link from 'next/link';
import { createSchoolAction, deleteSchoolAction, reorderSchoolsAction, updateSchoolAction } from '../actions';
import { listSchools } from '@/app/lib/contentStore';
import { requireAdmin } from '@/app/lib/adminAuth';
import ConfirmSubmitButton from '../confirm-submit-button';

type Params = { type?: string; message?: string };

function orderAfterMove(ids: string[], index: number, delta: number): string {
  const target = index + delta;
  if (target < 0 || target >= ids.length) return ids.join(',');
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next.join(',');
}

export default async function AdminSchoolsPage({ searchParams }: { searchParams?: Promise<Params> | Params }) {
  await requireAdmin();
  const schools = await listSchools();
  const ids = schools.map((school) => school.id);
  const params = (await searchParams) ?? {};

  return <main className="min-h-screen bg-kosice-navy px-4 py-10"><div className="max-w-5xl mx-auto">
    <h1 className="text-3xl font-black font-montserrat text-white uppercase">Admin • Školy</h1><p className="text-kosice-gray mt-2 mb-8">Spravujte zoznam zapojených škôl a jeho poradie.</p>
    {params.message && <p role="alert" className={`mb-6 rounded-lg border px-4 py-3 ${params.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>{params.message}</p>}
    <form action={createSchoolAction} className="bg-white/5 border border-white/10 rounded-2xl p-6 grid md:grid-cols-2 gap-4 mb-8"><label className="text-sm text-kosice-gray">Názov školy<input id="new-school-name" name="name" required className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><label className="text-sm text-kosice-gray">Adresa (voliteľná)<input id="new-school-address" name="address" className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><button className="justify-self-start px-5 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg">Pridať školu</button></form>
    <div className="space-y-3">{schools.map((school, index) => <article key={school.id} className="bg-white/5 border border-white/10 rounded-xl p-4"><form action={updateSchoolAction} className="grid md:grid-cols-2 gap-3"><input type="hidden" name="id" value={school.id} /><label className="text-sm text-kosice-gray">Názov školy<input name="name" defaultValue={school.name} required className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><label className="text-sm text-kosice-gray">Adresa<input name="address" defaultValue={school.address ?? ''} className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><button className="justify-self-start px-4 py-2 border border-kosice-yellow text-kosice-yellow rounded-lg">Uložiť zmeny</button></form><div className="mt-3 flex flex-wrap gap-3"><form action={reorderSchoolsAction}><input type="hidden" name="order" value={orderAfterMove(ids, index, -1)} /><button disabled={index === 0} className="text-sm text-kosice-yellow disabled:text-kosice-gray">↑ Vyššie</button></form><form action={reorderSchoolsAction}><input type="hidden" name="order" value={orderAfterMove(ids, index, 1)} /><button disabled={index === schools.length - 1} className="text-sm text-kosice-yellow disabled:text-kosice-gray">↓ Nižšie</button></form><form action={deleteSchoolAction}><input type="hidden" name="id" value={school.id} /><ConfirmSubmitButton confirmMessage={`Naozaj chcete odstrániť školu ${school.name}?`} className="text-sm text-red-300">Odstrániť školu</ConfirmSubmitButton></form></div></article>)}</div>
    <div className="mt-8 flex gap-4"><Link href="/admin" className="text-kosice-yellow hover:underline">← Dashboard</Link><Link href="/clenovia" className="text-kosice-yellow hover:underline">Verejné školy</Link></div>
  </div></main>;
}
