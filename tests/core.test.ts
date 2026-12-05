import { describe, it, expect } from 'vitest';
import { siteConfig } from '@/config/site';
import { negotiateLocale } from '@/i18n/locale';
import { validRecipient } from '@/lib/chains';
import { getPublicConfig } from '@/lib/site';
import en from '../messages/en.json';
import zh from '../messages/zh-TW.json';

describe('browser language negotiation', () => {
  it.each([
    ['zh-TW,zh;q=0.9,en;q=0.8', 'zh-TW'],
    ['en-GB,en;q=0.9', 'en'],
    ['ja-JP,zh-HK;q=0.9,en;q=0.8', 'en'],
    ['zh-CN,zh;q=0.9', 'en'],
    ['zh-SG', 'en'],
    ['zh', 'en'],
    ['zh-Hans', 'en'],
    ['zh-Hans-TW', 'en'],
    ['zh-TW', 'zh-TW'],
    ['zh-HK', 'zh-TW'],
    ['zh-MO', 'zh-TW'],
    ['zh-Hant', 'zh-TW'],
    ['zh-Hant-HK', 'zh-TW'],
    ['ZH-hANT-tw', 'zh-TW'],
    ['en;q=0.5,zh-TW;q=0.9', 'zh-TW'],
    ['en,zh-TW', 'en'],
    ['zh-TW;q=0,en;q=0.9', 'en'],
    ['zh-TW;q=garbage,en;q=1', 'en'],
    ['zh-abcdefghi', 'en'],
    ['ja-JP', 'en'],
    [null, 'en'],
    ['en;q=0,zh-TW;q=0.9', 'zh-TW'],
    ['zh;q=0.5,en;q=0.9', 'en'],
    ['zh;q=garbage,en;q=1', 'en'],
  ])('%s → %s', (header, expected) => expect(negotiateLocale(header)).toBe(expected));
  it('keeps both dictionaries and interpolation parameters in sync', () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en) as (keyof typeof en)[])
      expect(zh[key].match(/\{\w+\}/g)?.sort() || []).toEqual(
        en[key].match(/\{\w+\}/g)?.sort() || [],
      );
  });
});

const { evm: evmAddress, solana: solanaAddress, bitcoin: bitcoinAddress } = siteConfig.recipients;
describe('receiving addresses', () => {
  it('shows the EVM address on five networks and separate Solana and Bitcoin addresses', () => {
    const config = getPublicConfig();
    expect(config.networks).toHaveLength(7);
    expect(config.networks.find((network) => network.id === 'solana')?.address).toBe(solanaAddress);
    expect(config.networks.find((network) => network.id === 'bitcoin')?.address).toBe(
      bitcoinAddress,
    );
    const evm = config.networks.filter((network) => !['solana', 'bitcoin'].includes(network.id));
    expect(evm.map((network) => network.id).sort()).toEqual([
      'arbitrum',
      'base',
      'ethereum',
      'optimism',
      'polygon',
    ]);
    expect(evm.every((network) => network.address === evmAddress)).toBe(true);
  });
  it('does not publish missing or invalid addresses', () => {
    const config = getPublicConfig({
      ...siteConfig,
      recipients: { evm: '', solana: 'invalid', bitcoin: '' },
    });
    expect(config.networks).toEqual([]);
  });
  it('can display Solana independently', () => {
    const config = getPublicConfig({
      ...siteConfig,
      recipients: { evm: '', solana: solanaAddress, bitcoin: '' },
    });
    expect(config.networks.map((network) => network.id)).toEqual(['solana']);
  });
  it('rejects zero and malformed addresses locally', () => {
    expect(validRecipient('evm', `0x${'0'.repeat(40)}`)).toBe(false);
    expect(validRecipient('evm', '0xhello')).toBe(false);
    expect(validRecipient('solana', '11111111111111111111111111111111')).toBe(false);
    expect(validRecipient('solana', evmAddress)).toBe(false);
    expect(validRecipient('solana', 'z'.repeat(44))).toBe(false);
  });
  it('accepts mainnet Bitcoin address formats and rejects other networks', () => {
    expect(validRecipient('bitcoin', bitcoinAddress)).toBe(true);
    expect(validRecipient('bitcoin', bitcoinAddress.toUpperCase())).toBe(true);
    expect(validRecipient('bitcoin', '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')).toBe(true);
    expect(validRecipient('bitcoin', '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy')).toBe(true);
    expect(validRecipient('bitcoin', bitcoinAddress.replace('bc1', 'tb1'))).toBe(false);
    expect(validRecipient('bitcoin', bitcoinAddress.replace('bc1', 'bC1'))).toBe(false);
    expect(validRecipient('bitcoin', evmAddress)).toBe(false);
    expect(validRecipient('bitcoin', solanaAddress)).toBe(false);
  });
});
