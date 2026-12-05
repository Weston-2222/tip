'use client';

import { Check, ChevronDown, Globe2, Moon, Sun } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import { isLocale, localeCookie } from '@/i18n/locale';

export function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const languageControl = useRef<HTMLDivElement>(null);
  const languageButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!languageOpen) return;
    function dismiss(event: PointerEvent) {
      if (!languageControl.current?.contains(event.target as Node)) setLanguageOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setLanguageOpen(false);
        languageButton.current?.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [languageOpen]);

  function changeLanguage(value: string) {
    if (!isLocale(value)) return;
    document.cookie = `${localeCookie}=${value}; Path=/; SameSite=Lax; Max-Age=31536000${window.location.protocol === 'https:' ? '; Secure' : ''}`;
    const url = new URL(window.location.href);
    url.pathname = url.pathname.replace(/^\/(en|zh-TW)(?=\/|$)/, `/${value}`);
    window.location.assign(url.href);
  }

  const languages = [
    { value: 'en', label: 'English', lang: 'en' },
    { value: 'zh-TW', label: '繁體中文', lang: 'zh-TW' },
  ];

  return (
    <header className="site-header">
      <a className="wordmark" href={`/${locale}`} tabIndex={0}>
        {t('brand')}
        <span className="wordmark-dot">.</span>
      </a>
      <div className="header-controls">
        <div
          className="language-control"
          ref={languageControl}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setLanguageOpen(false);
          }}
        >
          <button
            ref={languageButton}
            type="button"
            tabIndex={0}
            className="language-trigger"
            aria-label={`${t('language')}: ${locale === 'en' ? 'English' : '繁體中文'}`}
            aria-expanded={languageOpen}
            aria-controls="language-options"
            onClick={() => setLanguageOpen(!languageOpen)}
          >
            <Globe2 size={16} aria-hidden="true" />
            <span>{locale === 'en' ? 'EN' : '繁中'}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <div
            id="language-options"
            className="language-options"
            role="group"
            aria-label={t('language')}
            hidden={!languageOpen}
          >
            {languages.map((language) => (
              <button
                key={language.value}
                type="button"
                // Safari's default Tab navigation needs an explicit tab stop on buttons.
                tabIndex={0}
                lang={language.lang}
                aria-pressed={locale === language.value}
                onClick={() => changeLanguage(language.value)}
              >
                {language.label}
                {locale === language.value && <Check size={16} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          tabIndex={0}
          className="icon-button"
          aria-label={t('theme')}
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        >
          {mounted && resolvedTheme === 'light' ? (
            <Moon size={18} aria-hidden="true" />
          ) : (
            <Sun size={18} aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
