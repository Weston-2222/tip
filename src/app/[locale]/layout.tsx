import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/locale';
import { getPublicConfig, siteUrl } from '@/lib/site';
import { Providers } from '@/components/providers';
import { Header } from '@/components/header';
import '@fontsource-variable/dm-sans';
import '../globals.css';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale });
  const config = getPublicConfig();
  return {
    metadataBase: siteUrl(),
    title: t('metaTitle', { name: config.name }),
    description: t('metaDescription', { name: config.name }),
    openGraph: {
      type: 'website',
      locale: locale === 'en' ? 'en_US' : 'zh_TW',
      title: t('metaTitle', { name: config.name }),
      description: t('metaDescription', { name: config.name }),
    },
    icons: { icon: '/icon.svg' },
  };
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <div className="page-shell">
              <Header />
              {children}
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
