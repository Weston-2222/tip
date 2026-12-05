export const locales = ['en', 'zh-TW'] as const;
export type Locale = (typeof locales)[number];
export const localeCookie = 'TIP_LOCALE';
export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);

export function negotiateLocale(header: string | null): Locale {
  const preferences = (header ?? '')
    .slice(0, 4096)
    .split(',')
    .map((entry, index) => {
      const [tag, ...params] = entry.trim().toLowerCase().split(';');
      const qParam = params.find((p) => p.trim().startsWith('q='));
      const q = qParam ? Number(qParam.trim().slice(2)) : 1;
      return { tag, q, index };
    })
    .filter(
      ({ tag, q }) =>
        /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(tag) && Number.isFinite(q) && q > 0 && q <= 1,
    )
    .sort((a, b) => b.q - a.q || a.index - b.index);
  try {
    const preferred = new Intl.Locale(preferences[0]?.tag || 'en');
    const traditional =
      preferred.script === 'Hant' ||
      (!preferred.script && ['TW', 'HK', 'MO'].includes(preferred.region || ''));
    return preferred.language === 'zh' && traditional ? 'zh-TW' : 'en';
  } catch {
    return 'en';
  }
}
