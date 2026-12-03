'use client';

/*
 * The bar fixed to the top of every page: my name, the inner pages, and the
 * ways to reach me. On narrow screens the contact links shrink to icons and
 * the pages fold into a Menu button.
 */

import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>
);
const ICONS = {
  linkedin: icon('M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z'),
  cv: icon('M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2zM9 13h6M9 17h6'),
  mail: icon('M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l9 6 9-6'),
  contact: icon('M8 9h8M8 13h6M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z'),
};

const PAGES = [
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/music', label: 'Music' },
  { href: '/support', label: 'Support' },
];

export default function LinksBar() {
  const path = usePathname() || '/';
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? 'page' : undefined);

  // On the home page the name takes you back to the trailhead without reloading.
  const onName = (e: MouseEvent<HTMLAnchorElement>) => {
    if (path !== '/') return;
    e.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const pageLinks = PAGES.map((p) => <a key={p.href} href={p.href} aria-current={current(p.href)}>{p.label}</a>);

  return (
    <header className="linksBar">
      <a className="linksName" href="/" onClick={onName} aria-label="Stefan Cutler, home">
        <span className="linksMark" aria-hidden="true">SC</span>
        <span className="linksNameText">Stefan Cutler</span>
      </a>
      <nav className="linksPages" aria-label="Pages">{pageLinks}</nav>
      <details className="linksMenu">
        <summary>Menu</summary>
        <nav aria-label="Pages">{pageLinks}</nav>
      </details>
      <nav className="linksNav" aria-label="Contact and CV">
        <a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">{ICONS.linkedin}<span>LinkedIn</span></a>
        <a className="linksCv" href="/stefan-cutler-resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="CV (PDF)">{ICONS.cv}<span>CV</span></a>
        <a href="mailto:stefan.cutler@gmail.com" aria-label="Email">{ICONS.mail}<span>Email</span></a>
        <a href="/contact" aria-label="Contact" aria-current={current('/contact')}>{ICONS.contact}<span>Contact</span></a>
      </nav>
    </header>
  );
}
