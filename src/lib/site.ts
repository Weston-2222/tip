import { siteConfig } from '@/config/site';
import { addressTypes, validRecipient, type Family } from './chains';

export type PublicConfig = {
  name: string;
  addresses: { id: Family; name: string; address: string }[];
};
export function getPublicConfig(config = siteConfig): PublicConfig {
  return {
    name: config.name,
    addresses: addressTypes.flatMap((type) => {
      const address = config.recipients[type.id].trim();
      return validRecipient(type.id, address) ? [{ id: type.id, name: type.name, address }] : [];
    }),
  };
}
export function siteUrl() {
  return new URL(siteConfig.url);
}
