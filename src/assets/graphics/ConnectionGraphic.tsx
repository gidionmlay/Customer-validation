import type { SVGProps } from 'react';
import { GraphicReveal } from '@/assets/graphics/GraphicReveal';

/**
 * Abstract editorial composition representing human connection and support.
 * Decorative only — hidden from assistive technology.
 */
export function ConnectionGraphic(props: SVGProps<SVGSVGElement>) {
  return (
    <GraphicReveal>
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        {...props}
      >
        <circle cx="96" cy="100" r="54" fill="#CCCCFF" fillOpacity="0.7" />
        <circle cx="176" cy="100" r="54" fill="#B2F0E8" fillOpacity="0.75" />
        <circle cx="136" cy="100" r="24" fill="#FFFFFF" fillOpacity="0.85" />
        <circle cx="136" cy="100" r="10" fill="#6666CC" />
        <circle cx="216" cy="48" r="14" fill="#FFD580" />
        <path
          d="M52 154C88 172 184 172 224 148"
          stroke="#6666CC"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="4 5"
        />
      </svg>
    </GraphicReveal>
  );
}
