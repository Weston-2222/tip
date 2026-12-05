export type Family = 'evm' | 'solana' | 'bitcoin';
export const networks: { id: string; name: string; family: Family }[] = [
  { id: 'base', name: 'Base', family: 'evm' },
  { id: 'solana', name: 'Solana', family: 'solana' },
  { id: 'bitcoin', name: 'Bitcoin', family: 'bitcoin' },
  { id: 'arbitrum', name: 'Arbitrum One', family: 'evm' },
  { id: 'optimism', name: 'OP Mainnet', family: 'evm' },
  { id: 'polygon', name: 'Polygon PoS', family: 'evm' },
  { id: 'ethereum', name: 'Ethereum', family: 'evm' },
];

// Basic local format checks only. Displaying an address never contacts a blockchain.
export function validRecipient(family: Family, value: string) {
  if (family === 'evm') return /^0x[0-9a-fA-F]{40}$/.test(value) && !/^0x0{40}$/i.test(value);
  if (family === 'bitcoin') {
    if (/^[13][1-9A-HJ-NP-Za-km-z]{25,34}$/.test(value)) return true;
    const singleCase = value === value.toLowerCase() || value === value.toUpperCase();
    return singleCase && /^bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}$/i.test(value);
  }
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)) return false;
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let number = 0n;
  for (const char of value) number = number * 58n + BigInt(alphabet.indexOf(char));
  if (number === 0n) return false;
  const leadingZeros = value.length - value.replace(/^1+/, '').length;
  let bytes = leadingZeros;
  while (number > 0n) {
    bytes++;
    number >>= 8n;
  }
  return bytes === 32;
}
