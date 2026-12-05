import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import type { PublicConfig } from '@/lib/site';
import { AddressCard } from './address-card';
import { Footer } from './footer';

export async function Landing({ config }: { config: PublicConfig }) {
  const t = await getTranslations();
  return (
    <main>
      <div className="hero-grid">
        <section className="hero-copy" aria-labelledby="intro-heading">
          <p className="profile-name">{config.name}</p>
          <p className="profile-tagline">{t('profileTagline')}</p>
          <h1 id="intro-heading">
            <span>{t('heroLine1')}</span>
            <span>{t('heroLine2')}</span>
          </h1>
          <p className="hero-description">{t('heroDescription')}</p>
          <p className="personal-note">{t('personalNote')}</p>
          <figure className="cat-duo">
            <div className="cat-stage">
              <Image
                className="cat-cutout cream-cat"
                src="/cats/cream-cat-cutout.webp"
                alt={t('creamCatAlt')}
                width={613}
                height={720}
                sizes="(max-width: 460px) 195px, 250px"
                loading="eager"
              />
              <Image
                className="cat-cutout black-cat"
                src="/cats/black-cat-cutout.webp"
                alt={t('blackCatAlt')}
                width={392}
                height={720}
                sizes="(max-width: 460px) 115px, 150px"
                loading="eager"
              />
              <span className="cat-speech cream-speech">{t('creamCatSays')}</span>
              <span className="cat-speech black-speech">{t('blackCatSays')}</span>
            </div>
            <figcaption>{t('catCaption')}</figcaption>
          </figure>
        </section>
        <AddressCard addresses={config.addresses} />
      </div>
      <Footer />
    </main>
  );
}
