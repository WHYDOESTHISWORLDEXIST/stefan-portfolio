import type { Metadata } from 'next';
import { Kalam } from 'next/font/google';
import './globals.css';
import './chalk.css';

// One handwriting face throughout. The chalk look comes from the SVG
// filters below, not from the font.
const hand = Kalam({
  variable: '--font-hand',
  subsets: ['latin'],
  weight: ['300', '400', '700'],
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
        className={`${hand.variable} antialiased`}
      >
        {/* SVG filters that turn plain shapes into chalk: a slight wobble, ragged
            edges, a grain of tiny holes where the chalk skipped over the
            board, patchy pressure, and a faint halo of dust. */}
        <svg className="chalkFilters" aria-hidden="true" focusable="false">
          {/* Headings, marks and drawn lines. */}
          <filter id="chalk" x="-8%" y="-25%" width="116%" height="150%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="3" xChannelSelector="R" yChannelSelector="G" result="wobble" />
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="8" result="edge" />
            <feDisplacementMap in="wobble" in2="edge" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="14" result="speck" />
            <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.3" result="speckMask" />
            <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="21" result="press" />
            <feColorMatrix in="press" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.7 0 0 0 1.6" result="pressMask" />
            <feComposite in="speckMask" in2="pressMask" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="mask" />
            <feComposite in="rough" in2="mask" operator="in" result="chalked" />
            <feGaussianBlur in="rough" stdDeviation="1.4" result="dustBlur" />
            <feColorMatrix in="dustBlur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .22 0" result="dust" />
            <feMerge><feMergeNode in="dust" /><feMergeNode in="chalked" /></feMerge>
          </filter>
          {/* Running text: the same idea, gentler, so it stays easy to read. */}
          <filter id="chalk-text" x="-4%" y="-20%" width="108%" height="140%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="5" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="1" seed="12" result="speck" />
            <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 2.05" result="speckMask" />
            <feComposite in="rough" in2="speckMask" operator="in" result="chalked" />
            <feGaussianBlur in="rough" stdDeviation="1" result="dustBlur" />
            <feColorMatrix in="dustBlur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .18 0" result="dust" />
            <feMerge><feMergeNode in="dust" /><feMergeNode in="chalked" /></feMerge>
          </filter>
          {/* Long lines and box edges: more wobble, and the odd spot where the
              chalk lifted off the board. */}
          <filter id="chalk-line" x="-3%" y="-60%" width="106%" height="220%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="2" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="wobble" />
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="6" result="edge" />
            <feDisplacementMap in="wobble" in2="edge" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed="17" result="speck" />
            <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.4 0 0 0 2.4" result="speckMask" />
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" seed="9" result="lift" />
            <feColorMatrix in="lift" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -8 0 0 0 6.1" result="liftMask" />
            <feComposite in="speckMask" in2="liftMask" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="mask" />
            <feComposite in="rough" in2="mask" operator="in" result="chalked" />
            <feGaussianBlur in="rough" stdDeviation="1.6" result="dustBlur" />
            <feColorMatrix in="dustBlur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .2 0" result="dust" />
            <feMerge><feMergeNode in="dust" /><feMergeNode in="chalked" /></feMerge>
          </filter>
        </svg>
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
