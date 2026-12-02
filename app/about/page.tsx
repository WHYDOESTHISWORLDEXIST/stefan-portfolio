export const metadata = {
  title: 'About Stefan',
  description: 'What Stefan is reading, playing, recommending and learning right now.',
};

const shelves = [
  {
    number: '01',
    title: 'Games I’m playing',
    note: 'Hypixel SkyBlock · Roblox · Grand Theft Auto V',
  },
  {
    number: '02',
    title: 'Books I’m reading',
    note: 'Animal Farm by George Orwell',
  },
  {
    number: '03',
    title: 'Books I recommend',
    note: '1984 · Rich Dad Poor Dad',
  },
  {
    number: '04',
    title: 'What I’m learning',
    note: 'Python, web development, robotics, and machine learning.',
  },
];

export default function AboutPage() {
  return (
    <main id="top" className="aboutPage">
      <nav className="nav shell" aria-label="Main navigation">
        <a className="returnButton" href="/">← Return home</a>
        <div className="navLinks"><a href="#currently">Currently</a><a href="/#timeline">School</a><a href="/support">Support</a><a href="/contact">Contact</a></div>
      </nav>

      <header className="aboutHero shell">
        <p className="kicker">About me</p>
        <h1>I like figuring out how things work.</h1>
        <div className="aboutIntro">
          <p>I&apos;m Stefan, a developer who is still early in the journey and serious about learning. I&apos;m drawn to projects that mix software, engineering, and practical problem-solving.</p>
          <p>This page is the less formal side of my portfolio—a running record of what I&apos;m playing, reading, recommending, and learning right now.</p>
        </div>
        <a className="jumpLink" href="#currently">See what I&apos;m into ↓</a>
      </header>

      <section className="currently shell" id="currently">
        <header className="sectionHead"><p>01 / Currently</p><h2>What has my attention</h2></header>
        <div className="shelfList">
          {shelves.map((shelf) => (
            <article className="shelf" key={shelf.title}>
              <span>{shelf.number}</span>
              <h3>{shelf.title}</h3>
              <p>{shelf.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="aboutValues">
        <div className="shell valuesGrid">
          <p className="kicker">02 / The short version</p>
          <div>
            <h2>Curious by default.</h2>
            <p>I learn best by making something real, testing it, and improving it. That might mean building a website, thinking through a robotic arm, or reading until a complicated subject starts to feel understandable.</p>
            <a className="textLink" href="/#projects">See my current projects ↗</a>
          </div>
        </div>
      </section>

      <footer className="footer shell"><span>© 2026 Stefan Cutler</span><div className="footerLinks"><a href="/privacy">Privacy</a><a href="/">Back home ↑</a></div></footer>
    </main>
  );
}
