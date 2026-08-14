export type DocumentType = 'statut' | 'uznesenie' | 'iny';

export interface DocumentItem {
  id: string;
  title: string;
  type: DocumentType;
  fileUrl: string;
  fileKey: string;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  images?: string[];
  imageKeys?: string[];
  coverImageIndex?: number;
  publishedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageKey: string;
  date: string;
  location: string;
}

export interface ContentStore {
  documents: DocumentItem[];
  news: NewsItem[];
  press?: NewsItem[];
  gallery: GalleryItem[];
}
