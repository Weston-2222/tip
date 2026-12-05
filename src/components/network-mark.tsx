import type { CSSProperties } from 'react';
export function NetworkMark({ id, size = 32 }: { id: string; size?: number }) {
  return (
    <span
      className={`network-mark network-${id}`}
      style={{ '--mark-size': `${size}px` } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none">
        {id === 'base' ? (
          <circle cx="16" cy="16" r="9" fill="currentColor" />
        ) : id === 'solana' ? (
          <g fill="currentColor">
            <path d="M9 8h17l-4 4H5zM5 14h17l4 4H9zM9 20h17l-4 4H5z" />
          </g>
        ) : id === 'bitcoin' ? (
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
        ) : id === 'ethereum' ? (
          <g fill="currentColor">
            <path d="m16 4 8 12-8 5-8-5z" />
            <path d="m8 18 8 5 8-5-8 10z" opacity=".6" />
          </g>
        ) : id === 'optimism' ? (
          <text x="4" y="21" fill="currentColor" fontSize="14" fontStyle="italic" fontWeight="800">
            OP
          </text>
        ) : id === 'polygon' ? (
          <path
            d="m16 12 6-3 6 4v7l-6 4-6-4v-8l-6-4-6 4v7l6 4 4-3m4-8 4-3"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="m16 4 11 6v12l-11 6-11-6V10L16 4Zm-6 18 7-13m0 13 4-8m-1 8 3-5"
            stroke="currentColor"
            strokeWidth="2"
          />
        )}
      </svg>
    </span>
  );
}
