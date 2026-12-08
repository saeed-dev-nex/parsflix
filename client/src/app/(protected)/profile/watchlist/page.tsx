import { redirect } from 'next/navigation';

// «لیست تماشا» در این محصول همان فهرست علاقه‌مندی‌هاست؛ مسیر قدیمی برای
// سازگاری به صفحه علاقه‌مندی‌ها هدایت می‌شود.
export default function ProfileWatchlistPage() {
  redirect('/profile/favorites');
}
