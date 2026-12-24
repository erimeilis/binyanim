/** The menorah's flame, tip to the right; styles.css sizes, places and colours it. */
export default function Flame({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="-1 -1 27 13" className={className}>
      <path d="M0 5.5c0-3.6 3.4-5.5 7.5-5.5 6 0 10.5 3.5 17.5 5.5-7 2-11.5 5.5-17.5 5.5-4.1 0-7.5-1.9-7.5-5.5z" />
    </svg>
  );
}
