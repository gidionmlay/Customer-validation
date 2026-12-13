import type { SVGProps } from 'react';
import { GraphicReveal } from '@/assets/graphics/GraphicReveal';
import { StewardGrowthArcs } from '@/assets/graphics/StewardGrowthArcs';

/**
 * Abstract editorial composition representing progressive financial growth.
 * Decorative only — hidden from assistive technology.
 */
export function GrowthGraphic(props: SVGProps<SVGSVGElement>) {
  return (
    <GraphicReveal>
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        {...props}
      >
        <rect x="36" y="132" width="52" height="36" rx="18" fill="#CCCCFF" fillOpacity="0.65" />
        <rect x="108" y="102" width="64" height="66" rx="24" fill="#B2F0E8" fillOpacity="0.65" />
        <rect x="192" y="64" width="52" height="104" rx="26" fill="#FFD580" fillOpacity="0.7" />
        <g transform="translate(60 44)">
          <StewardGrowthArcs width="160" height="120" />
        </g>
      </svg>
    </GraphicReveal>
  );
}
