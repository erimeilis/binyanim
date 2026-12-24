/** The mark is the site's menorah in small: rounded arms, a flame on each, passive on top and active below. */
const flame = (y: number) => `M24 ${y}c0-1 .9-1.5 2-1.5 1.7 0 2.9.9 4.5 1.5-1.6.6-2.8 1.5-4.5 1.5-1.1 0-2-.5-2-1.5z`;

export default function Logo() {
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0">
        <path
          d="M2 12.5v7M2 16h22M24 4H12a6 6 0 0 0-6 6v12a6 6 0 0 0 6 6h12M24 8h-9a5 5 0 0 0-5 5v6a5 5 0 0 0 5 5h9M24 12h-6a4 4 0 0 0 0 8h6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path d={[4, 8, 12].map(flame).join('')} className="fill-(--arm-passive)" />
        <path d={flame(16)} className="fill-(--arm-middle)" />
        <path d={[20, 24, 28].map(flame).join('')} className="fill-(--arm-active)" />
      </svg>
      {/* Below 35rem only the mark shows; the name stays for screen readers. */}
      <span className="sr-only text-xl font-semibold tracking-tight min-[35rem]:not-sr-only">Binyanimator</span>
    </>
  );
}
