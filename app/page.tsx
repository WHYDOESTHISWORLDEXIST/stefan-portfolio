import Image from 'next/image';
import { currentProjects, finishedProjects } from './projects/projects';
import TitleGate from './components/TitleGate';
import ChalkRule from './components/ChalkRule';

// Runs before the page paints so returning visitors never see a flash of the
// intro. Visiting /?intro clears the flag and plays it again.
const introScript = `try{var k='stefan-intro-seen';if(new URLSearchParams(location.search).has('intro'))sessionStorage.removeItem(k);if(sessionStorage.getItem(k))document.documentElement.classList.add('intro-seen')}catch(e){}`;

const certifications = [
  { item: 'Claude Certified Architect', issuer: 'Anthropic' },
  { item: 'HubSpot Marketing', issuer: 'HubSpot Academy' },
  { item: 'Rat tickling', issuer: 'Purdue University' },
  { item: 'Montana bear identification', issuer: 'Montana Fish, Wildlife & Parks' },
  { item: 'Unicorn hunter license', issuer: 'a novelty; no unicorns so far' },
  { item: 'Ordained minister', issuer: 'not yet asked to use it' },
];

// School and milestones only. What I'm reading or playing lives on /about.
const timeline = [
  { when: 'Aug 2022', what: 'Started at Great Neck South High School.' },
  { when: 'Jun 2026', what: 'Graduated from Great Neck South.' },
  { when: 'Sep 2026', what: 'Started at Olin College of Engineering, class of 2030, where the work is mostly building things. This suits me.' },
  { when: 'Sep 2026', what: 'Put this site and Stackwise online, and waited to see whether anyone would notice.' },
  { when: '2026', what: 'Finished the smart mirror and the click-beetle hopper. Finishing things is rarer than starting them, so I am writing it down.' },
  { when: 'Dec 2026', what: 'Rubbed the old site off the board and wrote it out again in chalk.' },
];

// "In development" → "in development", "Research phase" → "research".
const statusOf = (year: string) => year.replace(/ phase$/i, '').toLowerCase();

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <TitleGate />
      <main id="top" className="board">
        <nav className="boardNav shell" aria-label="Main navigation">
          <a className="chalkMark" href="#top" aria-label="Stefan Cutler, top of page">sc</a>
          <div className="boardNavLinks"><a href="/about">about</a><a href="/music">music</a><a href="/support">support</a><a href="/contact">contact</a></div>
        </nav>

        {/* ---------- Name ---------- */}
        <header className="boardHero shell">
          <h1 className="chalkName">Stefan Cutler</h1>
          <p className="chalkAside chalk-yellow">
            <svg className="chalkArrow" viewBox="0 0 120 60" aria-hidden="true"><path d="M112 52 C 80 50, 40 40, 14 12 M14 12 L 16 30 M14 12 L 32 16" /></svg>
            engineering student at Olin College, class of <span className="chalkCircled">2030</span>
          </p>
          <p className="boardIntro">I build machines, and the software that tells them what to do. Some of them work. Two of them are even finished, which surprised me more than anyone. The rest are in progress, and I have stopped apologising for that, because in progress is where all the interesting mistakes are.</p>
          <p className="boardLinks">
            <a href="mailto:stefan.cutler@gmail.com">email</a>
            <a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="/stefan-cutler-resume.pdf" target="_blank" rel="noopener noreferrer">CV (pdf)</a>
          </p>
        </header>

        <ChalkRule seed={3} className="shell" />

        {/* ---------- Projects ---------- */}
        <section className="boardSection shell" id="projects" aria-labelledby="projects-title">
          <h2 className="chalkHeading" id="projects-title">what I&apos;m building <span className="chalkCount">({currentProjects.length})</span></h2>
          <div className="chalkCards">
            {currentProjects.map((project, index) => (
              <a className="chalkCard" href={`/projects/${project.slug}`} key={project.slug}>
                <span className="chalkCardNo">{index + 1}.</span>
                <strong>{project.title}</strong>
                <span className="chalkCardRole">{project.role.toLowerCase()}</span>
                <span className="chalkCardDesc">{project.shortDescription}</span>
                <span className="chalkCardFoot">
                  <span className="chalkTools">{project.tools}</span>
                  <span className="chalkTag">{statusOf(project.year)}</span>
                </span>
              </a>
            ))}
          </div>
        </section>

        <ChalkRule seed={5} className="shell" />

        {/* ---------- Finished builds, with photos once they exist ---------- */}
        <section className="boardSection shell" id="built" aria-labelledby="built-title">
          <h2 className="chalkHeading" id="built-title">what I&apos;ve built <span className="chalkCount">({finishedProjects.length})</span></h2>
          <div className="builtList">
            {finishedProjects.map((project) => {
              const photo = project.photos?.[0];
              return (
                <a className={`builtItem${photo ? '' : ' builtItemNoPhoto'}`} href={`/projects/${project.slug}`} key={project.slug}>
                  {photo && (
                    <span className="taped builtPhoto">
                      <span className="tape tapeL" aria-hidden="true" />
                      <span className="tape tapeR" aria-hidden="true" />
                      <Image src={photo.src} width={photo.width} height={photo.height} sizes="(max-width: 700px) 80vw, 320px" alt={photo.alt} />
                    </span>
                  )}
                  <span className="builtText">
                    <strong>{project.title}</strong>
                    <span className="chalkCardDesc">{project.shortDescription}</span>
                    <span className="chalkTag">finished</span>
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <ChalkRule seed={8} tone="yellow" className="shell" />

        {/* ---------- Timeline: school and milestones ---------- */}
        <section className="boardSection shell" id="timeline" aria-labelledby="timeline-title">
          <h2 className="chalkHeading" id="timeline-title">how I got here</h2>
          <ol className="chalkTimeline">
            {timeline.map((t) => (
              <li key={t.what}><span className="chalkWhen">{t.when}</span><span>{t.what}</span></li>
            ))}
          </ol>
        </section>

        <ChalkRule seed={14} className="shell" />

        {/* ---------- Finished things ---------- */}
        <section className="boardSection shell" id="finished" aria-labelledby="finished-title">
          <h2 className="chalkHeading" id="finished-title">other evidence</h2>
          <p className="sectionNote">For anyone keeping score. Some of it is serious and some of it is not, and I have tried to be honest about which is which.</p>
          <div className="finishedGrid">
            <div>
              <h3 className="chalkSub">
                certificates
                {/* Six as tally marks: four strokes, a slash through them, and one more. */}
                <span className="tally" role="img" aria-label="six"><i /><i /><i /><i /><i className="tallySlash" /><i className="tallyNext" /></span>
              </h3>
              <ul className="chalkChecks">
                {certifications.map((c) => (
                  <li key={c.item}>{c.item} <span>— {c.issuer}</span></li>
                ))}
              </ul>
              <a className="chalkLink" href="/certifications">what each one involved →</a>
            </div>

            <div>
              <h3 className="chalkSub">websites</h3>
              <ul className="chalkChecks">
                <li>this one <span>— you are standing on it</span></li>
                <li><a href="/stackwise" target="_blank" rel="noopener noreferrer">Stackwise</a> <span>— a tolerance stack-up calculator</span></li>
              </ul>
              <h3 className="chalkSub chalkSubGap">a book</h3>
              <div className="bookRow">
                <a className="taped" href="https://www.amazon.com/dp/B0HBPKS26N" target="_blank" rel="noreferrer">
                  <span className="tape tapeL" aria-hidden="true" />
                  <span className="tape tapeR" aria-hidden="true" />
                  <Image src="/book-semiconductors.jpg" width={750} height={1200} sizes="(max-width: 700px) 40vw, 170px" alt="Cover of Semiconductors: All About Them, I Guess? by Stefan Cutler" />
                </a>
                <p className="bookNote"><i>Semiconductors: All About Them, I Guess?</i> A plain introduction to the chips everything now runs on. The title admits how the author felt halfway through. <a className="chalkLink" href="https://www.amazon.com/dp/B0HBPKS26N" target="_blank" rel="noreferrer">on Amazon →</a></p>
              </div>
            </div>
          </div>
        </section>

        <ChalkRule seed={21} tone="pink" className="shell" />

        {/* ---------- Contact ---------- */}
        <section className="boardSection boardContact shell" id="contact" aria-labelledby="contact-title">
          <h2 className="chalkHeading chalkBig" id="contact-title">if you are building something, write to me.</h2>
          <p className="sectionNote">I would rather hear about a half-finished thing than a polished one. Half-finished things are honest.</p>
          <p className="boardLinks boardLinksBig">
            <a href="/contact">write to me here</a>
            <a href="mailto:stefan.cutler@gmail.com">stefan.cutler@gmail.com</a>
            <a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
          <p className="chalkAside chalk-blue boardAboutNote">what I&apos;m reading, playing and listening to is on the <a href="/about">about page</a>, for anyone who judges a person by their habits.</p>
        </section>

        {/* ---------- Chalk tray ---------- */}
        <footer className="chalkTray">
          <div className="trayLedge" aria-hidden="true">
            <span className="stick stickWhite" />
            <span className="stick stickYellow" />
            <span className="stick stickStub" />
            <span className="stick stickPink" />
            <span className="eraser" />
          </div>
          <div className="trayLinks shell">
            <span>© 2026 Stefan Cutler</span>
            <span><a href="/privacy">privacy</a><a href="/?intro">replay the intro</a><a href="#top">back to the top ↑</a></span>
          </div>
        </footer>
      </main>
    </>
  );
}
