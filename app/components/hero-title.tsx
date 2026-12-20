/**
 * The giant word behind the photo. It fades to nothing towards the bottom, so
 * it melts into the page in both themes. Decoration, so screen readers skip it.
 */
export function HeroTitle({ text, className = "" }: { text: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1000 440" className={`hero-title font-display font-black ${className}`}>
      <defs>
        <linearGradient id="hero-title-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="209">
          <stop offset="0.1" stopColor="var(--color-red)" />
          <stop offset="0.95" stopColor="var(--color-red)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <text
        x={0}
        y={209}
        fontSize={260}
        textLength={1000}
        lengthAdjust="spacingAndGlyphs"
        transform="scale(1 2.05)"
        fill="url(#hero-title-fade)"
      >
        {text}
      </text>
    </svg>
  );
}
