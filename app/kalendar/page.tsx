import type { Metadata } from 'next';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import { getAllEvents } from '../lib/googleCalendar';
import { getSiteContent } from '../lib/contentStore';

export const metadata: Metadata = {
  title: 'Kalendár',
  description: 'Kalendár udalostí MSZ Košice vrátane histórie, synchronizovaný z Google Calendar.',
};

export const revalidate = 300;

export default async function CalendarPage() {
  const [events, content] = await Promise.all([getAllEvents(), getSiteContent()]);
  const now = new Date().getTime();

  return (
    <main className="min-h-screen bg-kosice-navy font-inter">
      <Navbar />
      <section className="pt-32 pb-12 px-4 max-w-6xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-black font-montserrat text-white uppercase mb-4">{content.calendar.title}</h1>
        <p className="text-kosice-gray max-w-2xl">{content.calendar.description}</p>
      </section>

      <section className="pb-28 px-4 max-w-6xl mx-auto">
        <div className="space-y-4">
          {events.length === 0 && <p className="text-kosice-gray">{content.calendar.emptyText}</p>}
          {events.map((event) => (
            <article key={event.id} className="bg-white/5 border border-white/10 rounded-xl p-5">
              <div className="mb-2">
                <span
                  className={`inline-flex text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full border ${
                    new Date(event.end || event.start).getTime() < now
                      ? 'text-kosice-gray border-white/20'
                      : 'text-kosice-yellow border-kosice-yellow/40'
                  }`}
                >
                  {new Date(event.end || event.start).getTime() < now ? 'História' : 'Nadchádzajúce'}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white font-montserrat">{event.summary}</h2>
              <p className="text-kosice-gray text-sm mt-2">
                {new Date(event.start).toLocaleString('sk-SK')} - {new Date(event.end).toLocaleString('sk-SK')}
              </p>
              {event.location && <p className="text-kosice-gray mt-2">Miesto: {event.location}</p>}
              {event.description && <p className="text-kosice-gray mt-2 whitespace-pre-line">{event.description}</p>}
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
