import type { SVGProps } from 'react';
import { GraphicReveal } from '@/assets/graphics/GraphicReveal';
import { StewardPathway } from '@/assets/graphics/StewardPathway';

/**
 * Abstract editorial composition representing a personal financial journey.
 * Decorative only — hidden from assistive technology.
 */
export function JourneyGraphic(props: SVGProps<SVGSVGElement>) {
  return (
    <GraphicReveal>
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        {...props}
      >
        <circle cx="216" cy="56" r="44" fill="#B2F0E8" fillOpacity="0.65" />
        <circle cx="72" cy="144" r="36" fill="#FFD580" fillOpacity="0.55" />
        <path
          d="M44 152C88 152 104 104 144 104C184 104 196 56 232 56"
          stroke="#6666CC"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="5 6"
        />
        <circle cx="44" cy="152" r="7" fill="#202035" />
        <circle cx="144" cy="104" r="9" fill="#CCCCFF" stroke="#6666CC" strokeWidth="2.5" />
        <circle cx="232" cy="56" r="11" fill="#6666CC" />
        <g transform="translate(18 18) scale(0.75)">
          <StewardPathway width="160" height="120" />
        </g>
      </svg>
    </GraphicReveal>
  );
}
