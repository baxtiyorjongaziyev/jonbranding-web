import { cookies } from 'next/headers';
import { ADMIN_COOKIE, TEAM_COOKIE, verifyAdminSession, verifyTeamSession } from '@/lib/admin/auth';
import LoginForm from '@/app/admin/hamkorlar/login-form';
import { getSalesContent } from '@/lib/sales-content';
import ProductBookClient from './product-book-client';
import { getDictionary, type Locale } from '@/lib/dictionaries';

// Ichki mahsulot kitobi — faqat jamoa paroli (SALES_TEAM_SECRET) yoki admin sessiyasi bilan.
// Tekshiruv sahifaning o'zida: layout'da qilinsa, kontent RSC ma'lumotida HTML'ga tushardi.
// Barcha narx va tarkiblar `src/lib/sales-content/` dan olinadi (docs/NARXLAR.md).
export default async function ProductBookPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const safeLang = ['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz';
  const dictionary = await getDictionary(safeLang);
  const labels = dictionary.productBook;
  const cookieStore = await cookies();
  const allowed =
    verifyAdminSession(cookieStore.get(ADMIN_COOKIE)?.value) ||
    verifyTeamSession(cookieStore.get(TEAM_COOKIE)?.value);

  if (!allowed) {
    return <LoginForm title={labels.loginTitle} labels={{ password: labels.password, submit: labels.signIn, error: labels.loginError }} scope="team" />;
  }

  return <ProductBookClient key={safeLang} lang={safeLang} labels={labels} content={getSalesContent(safeLang)} />;
}
