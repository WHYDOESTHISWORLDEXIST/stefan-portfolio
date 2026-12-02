import type { Metadata } from 'next';
import TopicShell from '../components/TopicShell';

export const metadata: Metadata = {
  title: 'Websites Launched — Stefan Cutler',
  description: 'Websites designed and launched by Stefan Cutler.',
  openGraph: { images: [] },
  twitter: { images: [] },
};

export default function WebsitesPage() {
  return (
    <TopicShell eyebrow="Live on the web" title="Websites launched" intro="Things I have built and put where anyone can use them, which is a little frightening.">
      <a className="topicEntry topicEntryLink" href="/"><span>01</span><div><h2>Personal portfolio</h2><p>2026 · Next.js · Cloudflare Workers</p><p className="topicNote">A record of what I am making and learning. You are on it now.</p><strong>Back to the homepage →</strong></div></a>
      <a className="topicEntry topicEntryLink" href="/stackwise" target="_blank" rel="noreferrer"><span>02</span><div><h2>Stackwise</h2><p>2026 · Engineering software</p><p className="topicNote">A tolerance stack-up calculator in the browser: it works out whether the small errors in your parts will add up to a large one.</p><strong>Visit website ↗</strong></div></a>
    </TopicShell>
  );
}
