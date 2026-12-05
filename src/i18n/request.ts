import { getRequestConfig } from 'next-intl/server';
import { isLocale } from './locale';
import en from '../../messages/en.json';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : 'en';
  const messages =
    locale === 'en' ? en : { ...en, ...(await import('../../messages/zh-TW.json')).default };
  return {
    locale,
    messages,
    timeZone: 'UTC',
    getMessageFallback: ({ key }) => en[key as keyof typeof en] || en.genericError,
  };
});
