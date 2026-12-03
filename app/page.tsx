import TitleGate from './components/TitleGate';
import ClimbOverlay from './climb/ClimbOverlay';
import data from './climb/trie-data.json';

// Runs before the page paints so returning visitors never see a flash of the
// intro. Visiting /?intro clears the flag and plays it again.
const introScript = `try{var k='stefan-intro-seen';if(new URLSearchParams(location.search).has('intro'))sessionStorage.removeItem(k);if(sessionStorage.getItem(k))document.documentElement.classList.add('intro-seen')}catch(e){}`;

const external = (href?: string) => !!href && href.startsWith('http');

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <TitleGate />
      <main id="top" className="home">
        <ClimbOverlay />

        {/* The whole trie as plain text. Screen readers and search engines always get it;
            it becomes the visible page when 3D is unavailable or reduced motion is on. */}
        <section className="trieList" aria-labelledby="trie-title">
          <div className="shell trieListInner">
            <div className="trieListHead">
              <p className="kicker">Mount Rainier, by way of a résumé</p>
              <h1 id="trie-title">Stefan Cutler</h1>
              <p className="trieIntro">Engineering student at Olin College, class of 2030. One trail up the mountain, a stop for each part of my résumé, and a path off to each thing I&apos;ve done.</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="trieMap" src="/climb/map.png" width={512} height={512} alt="Overview map of Mount Rainier with the résumé trail climbing the south face and branches off each stop" />
            <ol className="trieStops" reversed>
              <li className="trieSummit">
                <p className="trieStop">Stop {data.sections.length + 2} of {data.sections.length + 2} · Summit</p>
                <h2>{data.summit.title}</h2>
                <p className="trieRole">{data.summit.role}</p>
                {data.summit.lines.map((l) => <p key={l}>{l}</p>)}
              </li>
              {[...data.sections].reverse().map((section, i) => (
                <li key={section.id}>
                  <p className="trieStop">Stop {data.sections.length + 1 - i} of {data.sections.length + 2}</p>
                  <h2>{section.name}</h2>
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.id}>
                        {item.href ? (
                          <a href={item.href} target={external(item.href) ? '_blank' : undefined} rel={external(item.href) ? 'noopener noreferrer' : undefined}>{item.title}</a>
                        ) : <strong>{item.title}</strong>}
                        <span> — {item.line}</span>
                        {'finished' in item && item.finished && <span className="statusTag isFinished">✓ Finished</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="homeContact shell" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">If you are building something, write to me.</h2>
          <p>I would rather hear about a half-finished thing than a polished one.</p>
          <div className="homeContactLinks">
            <a href="/contact">Send a message</a>
            <a href="mailto:stefan.cutler@gmail.com">stefan.cutler@gmail.com</a>
            <a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="/stefan-cutler-resume.pdf" target="_blank" rel="noopener noreferrer">CV (PDF)</a>
          </div>
        </section>

        <footer className="footer shell">
          <span>© 2026 Stefan Cutler · Elevation: Terrain Tiles on AWS (USGS 3DEP)</span>
          <div className="footerLinks"><a href="/about">About</a><a href="/projects">Projects</a><a href="/music">Music</a><a href="/support">Support</a><a href="/privacy">Privacy</a><a href="/?intro">Replay the intro</a></div>
        </footer>
      </main>
    </>
  );
}
