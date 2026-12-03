import type { ReactNode } from 'react';
import PageNav from './PageNav';

type TopicShellProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
};

export default function TopicShell({ eyebrow, title, intro, children }: TopicShellProps) {
  return (
    <main id="top" className="topicPage">
      <PageNav />
      <header className="topicHero shell">
        <p className="kicker">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <section className="topicContent shell">{children}</section>
      <footer className="footer shell"><span>© 2026 Stefan Cutler</span><div className="footerLinks"><a href="/privacy">Privacy</a><a href="/">Back home ↑</a></div></footer>
    </main>
  );
}
