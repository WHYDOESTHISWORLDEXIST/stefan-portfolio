import Image from 'next/image';
import { projects } from './projects/projects';
import TitleGate from './components/TitleGate';
import Sheet from './components/Sheet';

// Runs before the page paints so returning visitors never see a flash of the
// intro. Visiting /?intro clears the flag and plays it again.
const introScript = `try{var k='stefan-intro-seen';if(new URLSearchParams(location.search).has('intro'))sessionStorage.removeItem(k);if(sessionStorage.getItem(k))document.documentElement.classList.add('intro-seen')}catch(e){}`;

const SHEETS = 5;

const certifications = [
  { item: 'Claude Certified Architect', issuer: 'Anthropic' },
  { item: 'HubSpot Marketing Certification', issuer: 'HubSpot Academy' },
  { item: 'Rat Tickling Certification', issuer: 'Purdue University' },
  { item: 'Montana Bear Identification', issuer: 'Montana Fish, Wildlife & Parks' },
  { item: 'Unicorn Hunter License', issuer: 'Novelty credential' },
  { item: 'Ordained Minister', issuer: 'Ordination credential' },
];

const revisions = [
  { rev: 'A', date: '2022-08', what: 'Started at Great Neck South High School.' },
  { rev: 'B', date: '2026-06', what: 'Graduated from Great Neck South.' },
  { rev: 'C', date: '2026-09', what: 'Started at Olin College of Engineering. Class of 2030.' },
  { rev: 'D', date: '2026-09', what: 'Launched this site and Stackwise.' },
  { rev: 'E', date: '2026-12', what: 'Redrew this site as a drawing set.' },
];

// "In development" → "IN DEV", "Research phase" → "RESEARCH", and so on.
const statusOf = (year: string) => year.replace(/ phase$/i, '').replace(/^In development$/i, 'In dev');

const pad = (n: number) => String(n).padStart(2, '0');

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <TitleGate />
      <main id="top" className="drawing">
        <nav className="drawingNav shell" aria-label="Main navigation">
          <a className="drawingMark" href="#top" aria-label="Stefan Cutler, top of page">SC</a>
          <div className="drawingNavLinks"><a href="/about">About</a><a href="/music">Music</a><a href="/support">Support</a><a href="/contact">Contact</a></div>
        </nav>

        <div className="shell sheets">
          {/* ---------- Sheet 1: general arrangement ---------- */}
          <Sheet number={1} of={SHEETS} title="General arrangement" className="sheetHero">
            <div className="heroDrawing">
              <h1 className="heroName">
                <span>
                  {/* A dimension line spanning the first name. */}
                  <span className="dim" aria-hidden="true"><i className="dimArrow dimArrowL" /><i className="dimArrow dimArrowR" /><em><b className="dimLong">Olin College of Engineering · class of 2030</b><b className="dimShort">Olin · 2030</b></em></span>
                  Stefan
                </span>
                <span>Cutler<b className="balloon heroBalloon" aria-hidden="true">1</b></span>
              </h1>
            </div>

            <div className="heroLower">
              <div className="notes">
                <h2>Notes:</h2>
                <ol>
                  <li><b className="balloon">1</b>Engineering student at Olin College. Great Neck South High School, 2026.</li>
                  <li>Writes C++, Java and TypeScript. Learning Python.</li>
                  <li>Mostly builds software that moves or measures physical things: robot arms, tolerance stacks, a mirror with a screen in it. See sheet 2.</li>
                  <li>Certified to tickle rats and to tell a black bear from a grizzly. See sheet 3.</li>
                  <li>All dimensions subject to change.</li>
                </ol>
              </div>

              <div className="titleBlock">
                <div className="tbCell tbWide"><span>Title</span><strong>Stefan Cutler — portfolio</strong></div>
                <div className="tbCell"><span>Drawn</span>S. Cutler</div>
                <div className="tbCell"><span>Date</span>2026-12</div>
                <div className="tbCell"><span>Scale</span>1 : 1</div>
                <div className="tbCell"><span>Rev</span>E</div>
                <div className="tbCell tbWide tbLinks">
                  <a href="mailto:stefan.cutler@gmail.com">Email</a>
                  <a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                  <a href="/stefan-cutler-resume.pdf" target="_blank" rel="noopener noreferrer">CV (PDF)</a>
                </div>
                <span className="stamp" aria-hidden="true">Released</span>
              </div>
            </div>

            <div className="drawingIndex">
              <h2>Drawing index</h2>
              <div className="dataTable indexTable" role="table" aria-label="Drawing index">
                <div className="dtRow dtHead" role="row"><span role="columnheader">Sheet</span><span role="columnheader">Contents</span><span role="columnheader">Qty</span></div>
                <a className="dtRow" role="row" href="#parts"><span role="cell">2</span><span role="cell">Parts list — current projects</span><span role="cell">{pad(projects.length)}</span></a>
                <a className="dtRow" role="row" href="#records"><span role="cell">3</span><span role="cell">Certifications, books, websites</span><span role="cell">09</span></a>
                <a className="dtRow" role="row" href="#notes"><span role="cell">4</span><span role="cell">Revision history and general notes</span><span role="cell">{pad(revisions.length)}</span></a>
                <a className="dtRow" role="row" href="#contact"><span role="cell">5</span><span role="cell">Approvals — get in touch</span><span role="cell">01</span></a>
              </div>
            </div>
          </Sheet>

          {/* ---------- Sheet 2: parts list ---------- */}
          <Sheet id="parts" number={2} of={SHEETS} title="Parts list">
            <header className="sheetHead">
              <h2>Things I&apos;m building</h2>
              <p>Each row opens the full write-up: what it is, what I did, and what I learned.</p>
            </header>
            <div className="dataTable partsTable" role="table" aria-label="Current projects">
              <div className="dtRow dtHead" role="row">
                <span role="columnheader">Item</span><span role="columnheader">Description</span><span role="columnheader">Material / process</span><span role="columnheader">Status</span>
              </div>
              {projects.map((project, index) => (
                <a className="dtRow" role="row" href={`/projects/${project.slug}`} key={project.slug}>
                  <span role="cell" className="ptItem">{pad(index + 1)}</span>
                  <span role="cell" className="ptDesc"><strong>{project.title}</strong><em>{project.role}</em>{project.shortDescription}</span>
                  <span role="cell" className="ptTools">{project.tools}</span>
                  <span role="cell" className="ptStatus">{statusOf(project.year)}</span>
                </a>
              ))}
            </div>
          </Sheet>

          {/* ---------- Sheet 3: certifications, books, websites ---------- */}
          <Sheet id="records" number={3} of={SHEETS} title="Purchased and finished parts">
            <div className="recordsGrid">
              <div>
                <h2 className="tableTitle">Certifications <span>({pad(certifications.length)})</span></h2>
                <div className="dataTable certTable" role="table" aria-label="Certifications">
                  <div className="dtRow dtHead" role="row"><span role="columnheader">No.</span><span role="columnheader">Item</span><span role="columnheader">Issuer</span></div>
                  {certifications.map((c, i) => (
                    <div className="dtRow" role="row" key={c.item}><span role="cell">{pad(i + 1)}</span><span role="cell">{c.item}</span><span role="cell">{c.issuer}</span></div>
                  ))}
                </div>
                <a className="sheetLink" href="/certifications">What each one involved →</a>

                <h2 className="tableTitle">Websites <span>(02)</span></h2>
                <div className="dataTable certTable" role="table" aria-label="Websites launched">
                  <div className="dtRow" role="row"><span role="cell">01</span><span role="cell">This portfolio</span><span role="cell">You are here</span></div>
                  <a className="dtRow" role="row" href="/stackwise" target="_blank" rel="noopener noreferrer"><span role="cell">02</span><span role="cell">Stackwise tolerance calculator</span><span role="cell">Open →</span></a>
                </div>
              </div>

              <a className="detailView" href="https://www.amazon.com/dp/B0HBPKS26N" target="_blank" rel="noreferrer">
                <span className="detailTag">Detail A · published book</span>
                <Image src="/book-semiconductors.jpg" width={750} height={1200} sizes="(max-width: 700px) 50vw, 260px" alt="Cover of Semiconductors: All About Them, I Guess? by Stefan Cutler" />
                <span className="detailCaption"><strong>Semiconductors: All About Them, I Guess?</strong>A plain introduction to what semiconductors are and why everything depends on them. On Amazon →</span>
              </a>
            </div>
          </Sheet>

          {/* ---------- Sheet 4: revision history and notes ---------- */}
          <Sheet id="notes" number={4} of={SHEETS} title="Revision history">
            <div className="notesGrid">
              <div>
                <h2 className="tableTitle">Revisions</h2>
                <div className="dataTable revTable" role="table" aria-label="Revision history">
                  <div className="dtRow dtHead" role="row"><span role="columnheader">Rev</span><span role="columnheader">Date</span><span role="columnheader">Description</span></div>
                  {revisions.map((r) => (
                    <div className="dtRow" role="row" key={r.rev}><span role="cell">{r.rev}</span><span role="cell">{r.date}</span><span role="cell">{r.what}</span></div>
                  ))}
                </div>
              </div>
              <div className="notes generalNotes">
                <h2>General notes:</h2>
                <ol>
                  <li>Reading <i>Animal Farm</i>. Recommends <i>1984</i> and <i>Rich Dad Poor Dad</i>.</li>
                  <li>Playing Hypixel SkyBlock, Roblox and GTA V.</li>
                  <li>Learning Python, robotics and machine learning.</li>
                  <li>Song of the week and playlists on the <a href="/music">music page</a>.</li>
                </ol>
                <a className="sheetLink" href="/about">More about me →</a>
              </div>
            </div>
          </Sheet>

          {/* ---------- Sheet 5: approvals / contact ---------- */}
          <Sheet id="contact" number={5} of={SHEETS} title="Approvals" className="sheetContact">
            <h2 className="contactTitle">Building something? I&apos;d like to hear about it.</h2>
            <div className="approvals">
              <a className="approvalBox" href="/contact"><span>Message</span>Write to me here →</a>
              <a className="approvalBox" href="mailto:stefan.cutler@gmail.com"><span>Email</span>stefan.cutler@gmail.com</a>
              <a className="approvalBox" href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noopener noreferrer"><span>LinkedIn</span>Stefan Cutler →</a>
            </div>
          </Sheet>
        </div>

        <footer className="drawingFooter shell">
          <span>© 2026 Stefan Cutler · Do not scale drawing</span>
          <div><a href="/privacy">Privacy</a><a href="/?intro">Replay intro</a><a href="#top">Back to top ↑</a></div>
        </footer>
      </main>
    </>
  );
}
