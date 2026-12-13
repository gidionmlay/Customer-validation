import type { SVGProps } from 'react';

export function StewardPathway(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <rect x="20" y="72" width="44" height="28" rx="14" fill="#CCCCFF" />
      <rect x="58" y="46" width="44" height="28" rx="14" fill="#B2F0E8" />
      <rect x="96" y="20" width="44" height="28" rx="14" fill="#FFD580" />
      <path
        d="M34 86C56 86 62 60 80 60C98 60 104 34 126 34"
        stroke="#6666CC"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <circle cx="126" cy="34" r="5" fill="#202035" />
    </svg>
  );
}
