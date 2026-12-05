import type { CSSProperties } from 'react';
import type { Family } from '@/lib/chains';
export function NetworkMark({ id, size = 32 }: { id: Family; size?: number }) {
  return (
    <span
      className={`network-mark network-${id}`}
      style={{ '--mark-size': `${size}px` } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none">
        {id === 'evm' ? (
          <g fill="currentColor">
            <path d="m16 4 8 12-8 5-8-5z" />
            <path d="m8 18 8 5 8-5-8 10z" opacity=".6" />
          </g>
        ) : id === 'solana' ? (
          <g fill="currentColor">
            <path d="M9 8h17l-4 4H5zM5 14h17l4 4H9zM9 20h17l-4 4H5z" />
          </g>
        ) : (
          <text
            x="16"
            y="24"
            textAnchor="middle"
            fill="currentColor"
            fontSize="25"
            fontWeight="700"
          >
            ₿
          </text>
        )}
      </svg>
    </span>
  );
}
