import { networks, validRecipient } from './chains';

export type PublicConfig = {
  name: string;
  networks: { id: string; name: string; address: string }[];
};
export function getPublicConfig(): PublicConfig {
  const recipients = {
    evm: (process.env.RECIPIENT_EVM || '').trim(),
    solana: (process.env.RECIPIENT_SOLANA || '').trim(),
    bitcoin: (process.env.RECIPIENT_BTC || '').trim(),
  };
  return {
    name: process.env.SITE_NAME || 'An internet stranger',
    networks: networks.flatMap((network) => {
      const address = recipients[network.family];
      return validRecipient(network.family, address)
        ? [{ id: network.id, name: network.name, address }]
        : [];
    }),
  };
}
export function siteUrl() {
  try {
    return new URL(process.env.SITE_URL || 'http://localhost:3000');
  } catch {
    return new URL('http://localhost:3000');
  }
}
