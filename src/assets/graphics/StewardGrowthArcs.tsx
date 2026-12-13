import type { SVGProps } from 'react';

export function StewardGrowthArcs(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M24 98C24 67.0721 49.0721 42 80 42C110.928 42 136 67.0721 136 98"
        stroke="#CCCCFF"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M44 98C44 78.1177 60.1177 62 80 62C99.8823 62 116 78.1177 116 98"
        stroke="#B2F0E8"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M64 98C64 89.1634 71.1634 82 80 82C88.8366 82 96 89.1634 96 98"
        stroke="#6666CC"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="122" cy="36" r="9" fill="#FFD580" />
    </svg>
  );
}
