export default function Logo() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="size-8 shrink-0 rounded-lg bg-sky-100 text-sky-900 dark:bg-[#172c3b] dark:text-sky-100"
      >
        <path
          d="M6 11v10m0-5h20M6 16c0-7 7-12 16-12h4M6 16c0-5 7-8 16-8h4M6 16c0-2 7-4 16-4h4M6 16c0 2 7 4 16 4h4M6 16c0 5 7 8 16 8h4M6 16c0 7 7 12 16 12h4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      {/* Below 400px only the mark shows; the name stays for screen readers. */}
      <span className="sr-only text-lg font-semibold tracking-tight min-[400px]:not-sr-only">Binyanimator</span>
    </>
  );
}
