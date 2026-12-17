export default function Crest({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Escudo de La República del Fútbol">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9a7b1e" /><stop offset=".5" stopColor="#f0d98c" /><stop offset="1" stopColor="#d4af37" />
        </linearGradient>
      </defs>
      <path d="M32 3 56 10v22c0 15-10 24-24 29C18 56 8 47 8 32V10Z" fill="#101013" stroke="url(#gold)" strokeWidth="3" />
      <circle cx="32" cy="29" r="11" fill="none" stroke="url(#gold)" strokeWidth="2.5" />
      <path d="M32 21l4.5 3.3-1.7 5.2h-5.6L27.5 24.3Z" fill="url(#gold)" />
      <path d="M14 47h36" stroke="#8b1e1e" strokeWidth="3" />
      <text x="32" y="57" textAnchor="middle" fontSize="8" fontWeight="700" fill="#f0d98c" fontFamily="sans-serif">LRF</text>
    </svg>
  );
}
