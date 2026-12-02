import type { Metadata } from 'next';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import './drawing.css';

// Archivo's width axis gives the narrow, upright lettering of a technical
// drawing; Plex Mono is for data, labels and tables.
const sans = Archivo({
  variable: '--font-sans',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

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
        className={`${sans.variable} ${mono.variable} antialiased`}
      >
        <aside className="identityBar" aria-label="Stefan Cutler contact links">
          <div className="shell identityBarInner">
            <span className="identityName">Stefan Cutler</span>
            <nav className="identityLinks" aria-label="Contact and résumé">
              <a href="mailto:stefan.cutler@gmail.com">stefan.cutler@gmail.com</a>
              <a
                href="https://www.linkedin.com/in/stefan-cutler-9015223b3"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <a href="/stefan-cutler-resume.pdf" target="_blank" rel="noopener noreferrer">
                CV (PDF)
              </a>
            </nav>
          </div>
        </aside>
        {children}
      </body>
    </html>
  );
}
