import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '../../components/navbar';
import Footer from '../../components/footer';
import { readStore } from '../../lib/contentStore';
import NewsImageLightbox from '@/app/components/news-image-lightbox';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const item = store.news.find((entry) => entry.slug === slug);

  if (!item) {
    return { title: 'Aktualita nenájdená' };
  }

  const cover = item.images?.[item.coverImageIndex ?? 0] ?? item.images?.[0];

  return {
    title: item.title,
    description: item.summary,
    // Cover photo as link preview when an article is shared (Facebook, Instagram, WhatsApp...).
    openGraph: {
      title: item.title,
      description: item.summary,
      type: 'article',
      publishedTime: new Date(item.publishedAt).toISOString(),
      ...(cover ? { images: [{ url: cover, alt: item.title }] } : {}),
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await readStore();
  const item = store.news.find((entry) => entry.slug === slug);

  if (!item) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-kosice-navy font-inter">
      <Navbar />
      <article className="pt-32 pb-28 px-4 max-w-4xl mx-auto">
        <p className="text-kosice-gray/70 text-sm mb-3">{new Date(item.publishedAt).toLocaleDateString('sk-SK')}</p>
        <h1 className="text-4xl md:text-5xl font-black font-montserrat text-white mb-4">{item.title}</h1>
        <p className="text-kosice-gray text-lg mb-8">{item.summary}</p>

        {item.images && item.images.length > 0 && <NewsImageLightbox images={item.images} title={item.title} />}

        <div className="text-kosice-gray whitespace-pre-line leading-relaxed">{item.content}</div>
      </article>
      <Footer />
    </main>
  );
}
