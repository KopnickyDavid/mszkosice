import { redirect } from 'next/navigation';

export default function AdminPressRedirectPage() {
  redirect('/admin/news');
}
