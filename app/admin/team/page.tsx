import Image from 'next/image';
import Link from 'next/link';
import { createTeamMemberAction, deleteTeamMemberAction, reorderTeamMembersAction, updateTeamMemberAction } from '../actions';
import { listTeamMembers } from '@/app/lib/contentStore';
import { requireAdmin } from '@/app/lib/adminAuth';
import ImageFileInput from '../image-file-input';
import ConfirmSubmitButton from '../confirm-submit-button';

type Params = { type?: string; message?: string };

function orderAfterMove(ids: string[], index: number, delta: number): string {
  const target = index + delta;
  if (target < 0 || target >= ids.length) return ids.join(',');
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next.join(',');
}

export default async function AdminTeamPage({ searchParams }: { searchParams?: Promise<Params> | Params }) {
  await requireAdmin();
  const team = await listTeamMembers();
  const ids = team.map((member) => member.id);
  const params = (await searchParams) ?? {};

  return <main className="min-h-screen bg-kosice-navy px-4 py-10"><div className="max-w-5xl mx-auto">
    <h1 className="text-3xl font-black font-montserrat text-white uppercase">Admin • Tím a pozície</h1>
    <p className="text-kosice-gray mt-2 mb-8">Pridávajte, upravujte, odstraňujte a presúvajte členov tímu. Fotku môžete nahradiť alebo odstrániť.</p>
    {params.message && <p role="alert" className={`mb-6 rounded-lg border px-4 py-3 ${params.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>{params.message}</p>}
    <form action={createTeamMemberAction} className="bg-white/5 border border-white/10 rounded-2xl p-6 grid md:grid-cols-3 gap-4 mb-8"><label className="text-sm text-kosice-gray">Pozícia<input id="new-team-role" name="role" required className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><label className="text-sm text-kosice-gray">Meno<input id="new-team-name" name="name" required className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><label className="text-sm text-kosice-gray">Fotka (voliteľná)<ImageFileInput id="new-team-photo" name="photo" className="mt-2 block text-white" /></label><button className="md:col-span-3 justify-self-start px-5 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg">Pridať člena</button></form>
    <div className="space-y-5">{team.map((member, index) => <article key={member.id} className="bg-white/5 border border-white/10 rounded-2xl p-5"><div className="flex flex-col sm:flex-row gap-5"><div className="w-24 h-28 shrink-0 bg-kosice-dark rounded-lg overflow-hidden flex items-center justify-center">{member.photoUrl ? <Image src={member.photoUrl} alt={member.name} width={96} height={112} className="w-full h-full object-cover" /> : <span className="text-kosice-gray text-xs text-center px-2">Bez fotky</span>}</div><form action={updateTeamMemberAction} className="grow grid md:grid-cols-2 gap-3"><input type="hidden" name="id" value={member.id} /><label className="text-sm text-kosice-gray">Pozícia<input name="role" defaultValue={member.role} required className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><label className="text-sm text-kosice-gray">Meno<input name="name" defaultValue={member.name} required className="mt-1 w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white" /></label><label className="text-sm text-kosice-gray">Nová fotka<ImageFileInput name="photo" className="mt-2 block text-white" /></label><label className="self-end flex items-center gap-2 text-sm text-kosice-gray"><input name="removePhoto" type="checkbox" /> Odstrániť aktuálnu fotku</label><button className="justify-self-start px-4 py-2 border border-kosice-yellow text-kosice-yellow rounded-lg">Uložiť zmeny</button></form></div><div className="mt-4 flex flex-wrap gap-3"><form action={reorderTeamMembersAction}><input type="hidden" name="order" value={orderAfterMove(ids, index, -1)} /><button disabled={index === 0} className="text-sm text-kosice-yellow disabled:text-kosice-gray">↑ Vyššie</button></form><form action={reorderTeamMembersAction}><input type="hidden" name="order" value={orderAfterMove(ids, index, 1)} /><button disabled={index === team.length - 1} className="text-sm text-kosice-yellow disabled:text-kosice-gray">↓ Nižšie</button></form><form action={deleteTeamMemberAction}><input type="hidden" name="id" value={member.id} /><ConfirmSubmitButton confirmMessage={`Naozaj chcete odstrániť člena ${member.name}?`} className="text-sm text-red-300">Odstrániť člena</ConfirmSubmitButton></form></div></article>)}</div>
    <div className="mt-8 flex gap-4"><Link href="/admin" className="text-kosice-yellow hover:underline">← Dashboard</Link><Link href="/clenovia" className="text-kosice-yellow hover:underline">Verejný tím</Link></div>
  </div></main>;
}
