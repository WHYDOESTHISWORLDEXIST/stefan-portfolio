import type { Metadata } from 'next';
import { Fraunces, Source_Sans_3, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import './alpine.css';

// Fraunces for headings, Source Sans 3 for reading, JetBrains Mono for figures
// such as the altitude readout.
const head = Fraunces({ variable: '--font-head', subsets: ['latin'], display: 'swap' });
const text = Source_Sans_3({ variable: '--font-text', subsets: ['latin'], display: 'swap' });
const num = JetBrains_Mono({ variable: '--font-num', subsets: ['latin'], weight: ['400', '500'], display: 'swap' });

// Small outline icons for the links bar on narrow screens.
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>
);
const ICONS = {
  linkedin: icon('M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z'),
  cv: icon('M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2zM9 13h6M9 17h6'),
  mail: icon('M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l9 6 9-6'),
  contact: icon('M8 9h8M8 13h6M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z'),
};

export const metadata: Metadata = {
  title: 'Stefan Cutler — engineering student, Olin College',
  description: 'Robot arms, tolerance stacks, a DECA study app and other things Stefan Cutler is building.',
  metadataBase: new URL('https://stefan-portfolio.stefan-cutler.workers.dev'),
  openGraph: {
    title: 'Stefan Cutler',
    description: 'Engineering student at Olin College. Robot arms, tolerance stacks and other things in progress.',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Stefan Cutler',
    description: 'Engineering student at Olin College. Robot arms, tolerance stacks and other things in progress.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${head.variable} ${text.variable} ${num.variable} antialiased`}
      >
        {/* Always visible, on every page: who this is, and how to reach him. */}
        <header className="linksBar">
          <a className="linksName" href="/">Stefan Cutler</a>
          <nav className="linksNav" aria-label="Contact and CV">
            <a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">{ICONS.linkedin}<span>LinkedIn</span></a>
            <a href="/stefan-cutler-resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="CV (PDF)">{ICONS.cv}<span>CV (PDF)</span></a>
            <a href="mailto:stefan.cutler@gmail.com" aria-label="Email">{ICONS.mail}<span>Email</span></a>
            <a href="/contact" aria-label="Contact">{ICONS.contact}<span>Contact</span></a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
