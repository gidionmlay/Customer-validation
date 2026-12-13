import type { SVGProps } from 'react';
import { GraphicReveal } from '@/assets/graphics/GraphicReveal';
import { StewardBalanceMark } from '@/assets/graphics/StewardBalanceMark';

/**
 * Abstract editorial composition representing equilibrium and financial clarity.
 * Decorative only — hidden from assistive technology.
 */
export function BalanceGraphic(props: SVGProps<SVGSVGElement>) {
  return (
    <GraphicReveal>
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        {...props}
      >
        <rect x="28" y="34" width="128" height="128" rx="64" fill="#CCCCFF" fillOpacity="0.5" />
        <circle cx="204" cy="116" r="46" fill="#B2F0E8" fillOpacity="0.7" />
        <circle cx="176" cy="52" r="16" fill="#FFD580" />
        <line
          x1="48"
          y1="158"
          x2="232"
          y2="158"
          stroke="#202035"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.2"
        />
        <g transform="translate(60 40)">
          <StewardBalanceMark width="160" height="120" />
        </g>
      </svg>
    </GraphicReveal>
  );
}
