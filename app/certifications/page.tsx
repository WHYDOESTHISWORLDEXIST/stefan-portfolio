import type { Metadata } from 'next';
import TopicShell from '../components/TopicShell';

export const metadata: Metadata = {
  title: 'Certifications — Stefan Cutler',
  description: 'Certifications and independent learning completed by Stefan Cutler.',
  openGraph: { images: [] },
  twitter: { images: [] },
};

export default function CertificationsPage() {
  return (
    <TopicShell eyebrow="Credentials" title="Certifications" intro="Some of these are serious and some are not. I have tried to be honest about which is which, which is more than most lists of credentials manage.">
      <article className="topicEntry"><span>01</span><div><h2>Claude Certified Architect</h2><p>Anthropic</p><p className="topicNote">How to design systems and workflows around Claude, and how to tell when it is the wrong tool.</p></div></article>
      <article className="topicEntry"><span>02</span><div><h2>HubSpot Marketing Certification</h2><p>HubSpot Academy</p><p className="topicNote">The ordinary machinery of marketing: how to plan it, how to say it, and how to measure whether anyone listened.</p></div></article>
      <article className="topicEntry"><span>03</span><div><h2>Rat Tickling Certification</h2><p>Purdue University</p><p className="topicNote">A real course on a real, studied technique for making laboratory rats less miserable. It sounds like a joke. I took it seriously.</p></div></article>
      <article className="topicEntry"><span>04</span><div><h2>Montana Bear Identification Certification</h2><p>Montana Fish, Wildlife &amp; Parks</p><p className="topicNote">How to tell a black bear from a grizzly from its build and its features in the field. The kind of knowledge you hope never to need in a hurry.</p></div></article>
      <article className="topicEntry"><span>05</span><div><h2>Unicorn Hunter License</h2><p>License credential</p><p className="topicNote">A novelty. I have not found a unicorn. I have stopped expecting to, but I keep the licence.</p></div></article>
      <article className="topicEntry"><span>06</span><div><h2>Ordained Ministry</h2><p>Ordination credential</p><p className="topicNote">An ordination credential. No one has asked me to use it yet.</p></div></article>
    </TopicShell>
  );
}
