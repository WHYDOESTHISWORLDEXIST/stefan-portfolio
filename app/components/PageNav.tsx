/*
 * The row under the links bar on every inner page: one clear way back, and
 * the jumps within the page.
 */

type Link = { href: string; label: string };

export default function PageNav({ back = { href: '/', label: 'Back to the mountain' }, links = [] }: { back?: Link; links?: Link[] }) {
  return (
    <nav className="pageNav shell" aria-label="Page">
      <a className="backButton" href={back.href}>
        <span className="backArrow" aria-hidden="true">←</span>
        <span>{back.label}</span>
      </a>
      {links.length > 0 && (
        <div className="pageLinks">
          {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </div>
      )}
    </nav>
  );
}
