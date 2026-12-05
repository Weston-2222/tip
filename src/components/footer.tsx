import { getTranslations } from 'next-intl/server';

export async function Footer() {
  const t = await getTranslations();
  return (
    <footer className="site-footer">
      <p>{t('footer')}</p>
      <p>{t('privacyNote')}</p>
    </footer>
  );
}
