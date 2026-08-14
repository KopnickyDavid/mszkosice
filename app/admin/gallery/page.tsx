import { redirect } from 'next/navigation';

export default function AdminGalleryRedirectPage() {
  redirect('/admin/news');
}
