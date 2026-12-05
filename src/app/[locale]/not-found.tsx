import { getTranslations, getLocale } from 'next-intl/server';
export default async function NotFound() {
  const t = await getTranslations();
  const locale = await getLocale();
  return (
    <main className="not-found">
      <h1>{t('notFoundTitle')}</h1>
      <p>{t('notFoundBody')}</p>
      <a className="primary-button" href={`/${locale}`}>
        {t('home')}
      </a>
    </main>
  );
}
