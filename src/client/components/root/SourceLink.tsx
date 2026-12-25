/** A word's page on Pealim, as an icon: the site's name is its label and its hover title. */
export default function SourceLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label="Pealim" title="Pealim" className="source-link">
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 5H4.5v10.5H15V12M11.5 4H16v4.5M16 4l-7 7" />
      </svg>
    </a>
  );
}
