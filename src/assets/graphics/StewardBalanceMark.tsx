import type { SVGProps } from 'react';

export function StewardBalanceMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <circle cx="56" cy="56" r="36" fill="#CCCCFF" />
      <circle cx="104" cy="64" r="28" fill="#B2F0E8" fillOpacity="0.85" />
      <circle cx="84" cy="34" r="12" fill="#FFD580" />
      <path
        d="M28 96H132"
        stroke="#202035"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.25"
      />
      <circle cx="80" cy="60" r="16" stroke="#6666CC" strokeWidth="2.5" />
    </svg>
  );
}
