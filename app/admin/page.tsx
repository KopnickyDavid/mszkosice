import type { Metadata } from 'next';
import Link from 'next/link';
import { logoutAction } from './actions';
import { requireAdmin } from '@/app/lib/adminAuth';
import { listSchools, listTeamMembers, readStore } from '@/app/lib/contentStore';

export const metadata: Metadata = {
  title: 'Admin dashboard',
  description: 'Správa obsahu webu MSZ Košice.',
};

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [store, teamMembers, schools] = await Promise.all([readStore(), listTeamMembers(), listSchools()]);

  const cards = [
    { title: 'Dokumenty', value: store.documents.length, href: '/admin/documents' },
    { title: 'Novinky', value: store.news.length, href: '/admin/news' },
    { title: 'Obsah webu', value: 'Editovať', href: '/admin/content' },
    { title: 'Tím a pozície', value: teamMembers.length, href: '/admin/team' },
    { title: 'Školy', value: schools.length, href: '/admin/schools' },
  ];

  return (
    <main className="min-h-screen bg-kosice-navy px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-black font-montserrat text-white uppercase">Admin panel</h1>
            <p className="text-kosice-gray mt-2">Správa dokumentov, noviniek, stránok, tímu a škôl.</p>
          </div>
          <form action={logoutAction}>
            <button className="px-4 py-2 border border-white/20 text-white rounded-lg hover:border-kosice-yellow hover:text-kosice-yellow transition">
              Odhlásiť sa
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-kosice-yellow/50 transition"
            >
              <p className="text-kosice-gray text-sm uppercase tracking-wider">{card.title}</p>
              <p className="text-4xl font-black text-white mt-2">{card.value}</p>
              <p className="text-kosice-yellow text-sm mt-4">Otvoriť správu →</p>
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <Link href="/" className="text-kosice-yellow hover:underline">
            Prejsť na verejný web
          </Link>
        </div>
      </div>
    </main>
  );
}
