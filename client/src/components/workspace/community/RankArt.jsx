import { useId } from "react";

export function Crown() {
  const id = useId();
  return (
    <svg aria-hidden="true" className="champion-crown" viewBox="0 0 72 46">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#fff6ad" />
          <stop offset=".55" stopColor="#ffcc40" />
          <stop offset="1" stopColor="#e68a09" />
        </linearGradient>
      </defs>
      <path d="M12 31 7 12l16 10L36 5l13 17 16-10-5 19Z" fill={`url(#${id})`} stroke="#ffe68b" strokeLinejoin="round" />
      <path fill="#fff4ac" d="m12 31-5-19 16 10Zm24-26v26L23 22Z" opacity=".55" />
      <path fill="#d98709" d="M60 31 49 22l16-10Z" />
      <path fill="#ac5a08" d="m36 15 5 7-5 6-5-6Z" />
      <rect x="12" y="34" width="48" height="6" rx="3" fill={`url(#${id})`} />
      {[6, 36, 66].map(x => <circle key={x} cx={x} cy={x === 36 ? 5 : 11} r="4" fill={`url(#${id})`} />)}
    </svg>
  );
}

export function Medal({ rank }) {
  const id = useId();
  return (
    <svg className="rank-medal" viewBox="0 0 40 46" role="img" aria-label={`Rank ${rank}`}>
      <defs>
        <linearGradient id={id} x2=".75" y2="1">
          <stop stopColor="var(--metal)" />
          <stop offset=".32" stopColor="var(--shine)" />
          <stop offset=".6" stopColor="var(--metal)" />
          <stop offset="1" stopColor="var(--edge)" />
        </linearGradient>
      </defs>
      <path fill="var(--edge)" d="M9 25 3 44l8-3 5 5 5-19Zm22 0 6 19-8-3-5 5-5-19Z" />
      <circle cx="20" cy="19" r="18" fill={`url(#${id})`} stroke="var(--shine)" />
      <circle cx="20" cy="19" r="14" fill="none" stroke="var(--edge)" />
      <text x="20" y="26" textAnchor="middle" fontSize="20" fontWeight="900" fill="var(--engraving)">{rank}</text>
    </svg>
  );
}

export function Laurels() {
  return (
    <svg aria-hidden="true" className="rank-laurels" viewBox="0 0 160 94">
      {[false, true].map(flip => (
        <g key={String(flip)} transform={flip ? "translate(160 0) scale(-1 1)" : undefined}>
          <path d="M56 86Q9 70 21 18" stroke="currentColor" fill="none" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4, 5].map(i => (
            <path key={i} transform={`rotate(${-i * 12} 79 39)`} fill="currentColor"
              d="M18 31Q9 27 10 14Q19 20 18 31M18 31Q19 19 30 16Q28 26 18 31" />
          ))}
        </g>
      ))}
    </svg>
  );
}
