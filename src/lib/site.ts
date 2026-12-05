import { siteConfig } from '@/config/site';
import { networks, validRecipient } from './chains';

export type PublicConfig = {
  name: string;
  networks: { id: string; name: string; address: string }[];
};
export function getPublicConfig(config = siteConfig): PublicConfig {
  return {
    name: config.name,
    networks: networks.flatMap((network) => {
      const address = config.recipients[network.family].trim();
      return validRecipient(network.family, address)
        ? [{ id: network.id, name: network.name, address }]
        : [];
    }),
  };
}
export function siteUrl() {
  return new URL(siteConfig.url);
}
