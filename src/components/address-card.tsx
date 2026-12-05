'use client';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Copy } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { PublicConfig } from '@/lib/site';
import { NetworkMark } from './network-mark';

export function AddressCard({ networks }: { networks: PublicConfig['networks'] }) {
  const t = useTranslations();
  const [selectedId, setSelectedId] = useState(networks[0]?.id);
  const [copiedAddress, setCopiedAddress] = useState('');
  const [copyError, setCopyError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selected = networks.find((network) => network.id === selectedId) || networks[0];
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyAddress() {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.address);
      setCopyError('');
      setCopiedAddress(selected.address);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiedAddress(''), 2000);
    } catch {
      setCopyError(selected.address);
    }
  }
  return (
    <section className="address-card" aria-labelledby="receive-heading">
      <div className="card-heading">
        <div>
          <h2 id="receive-heading">{t('receiveTitle')}</h2>
          <p>{t('receiveSubtitle')}</p>
        </div>
      </div>
      {selected ? (
        <>
          <p className="field-label" id="network-label">
            {t('chooseNetwork')}
          </p>
          <div className="network-options" role="group" aria-labelledby="network-label">
            {networks.map((network) => (
              <button
                key={network.id}
                type="button"
                tabIndex={0}
                aria-pressed={selected.id === network.id}
                onClick={() => {
                  setSelectedId(network.id);
                  setCopiedAddress('');
                  setCopyError('');
                }}
              >
                <NetworkMark id={network.id} size={22} />
                <span>{network.name}</span>
              </button>
            ))}
          </div>
          <div className="address-details">
            <p className="field-label">{t('address')}</p>
            <code tabIndex={0} aria-label={t('address')}>
              {selected.address}
            </code>
            <button
              type="button"
              tabIndex={0}
              className="primary-button"
              onClick={() => void copyAddress()}
            >
              {copiedAddress === selected.address ? (
                <Check size={17} aria-hidden="true" />
              ) : (
                <Copy size={17} aria-hidden="true" />
              )}
              {copiedAddress === selected.address ? t('copied') : t('copyAddress')}
            </button>
            <p
              className={`copy-feedback${copyError === selected.address ? ' has-error' : ''}`}
              role="status"
            >
              {copyError === selected.address
                ? t('copyFallback')
                : copiedAddress === selected.address
                  ? t('copied')
                  : ''}
            </p>
          </div>
          <p className="network-note">{t('networkNote', { network: selected.name })}</p>
          <figure className="address-qr">
            <QRCodeSVG
              value={selected.address}
              size={156}
              marginSize={4}
              title={t('qrLabel', { network: selected.name })}
            />
            <figcaption>
              <span className="qr-caption">{t('scanAddress')}</span>
              <span>{t('manualNote')}</span>
            </figcaption>
          </figure>
        </>
      ) : (
        <p className="empty-address">{t('noAddress')}</p>
      )}
    </section>
  );
}
