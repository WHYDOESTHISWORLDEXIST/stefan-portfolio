import type { Metadata } from 'next';
import { Young_Serif, Nunito } from 'next/font/google';
import LinksBar from './components/LinksBar';
import './globals.css';

// Young Serif for headings: warm and a little hand-cut. Nunito for everything
// else: rounded letterforms that suit the bubble panels.
const head = Young_Serif({ variable: '--font-head', subsets: ['latin'], weight: '400', display: 'swap' });
const text = Nunito({ variable: '--font-text', subsets: ['latin'], display: 'swap' });

const description = 'Engineering student at Olin College. A résumé laid out as a climb up Mount Rainier: projects, experience, and the firmware at the summit.';

export const metadata: Metadata = {
  // Every page title ends with the full name.
  title: { default: 'Engineering student, Olin College — Stefan Cutler', template: '%s — Stefan Cutler' },
  description,
  metadataBase: new URL('https://stefan-portfolio.stefan-cutler.workers.dev'),
  icons: { icon: '/favicon.svg' },
  openGraph: { title: 'Stefan Cutler', description, images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: 'Stefan Cutler', description, images: ['/og.png'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${head.variable} ${text.variable}`}>
        <LinksBar />
        {children}
      </body>
    </html>
  );
}
