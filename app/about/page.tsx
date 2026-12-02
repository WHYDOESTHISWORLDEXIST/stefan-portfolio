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
    title: 'The book I’m reading',
    note: 'Animal Farm by George Orwell',
  },
  {
    number: '03',
    title: 'Books I’d press on anyone',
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
        <h1>I have to know how things work, even when it does me no good.</h1>
        <div className="aboutIntro">
          <p>I&apos;m Stefan. I study engineering at Olin. I have a habit, perhaps a weakness, of taking a thing apart until I understand it, and then finding I can&apos;t put the question down either.</p>
          <p>This is the informal page: what I am reading, playing and learning at the moment. It changes. I would worry about myself if it didn&apos;t.</p>
        </div>
        <a className="jumpLink" href="#currently">What has my attention ↓</a>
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
            <h2>I learn by making the mistake myself.</h2>
            <p>Reading about a thing is not the same as building it. So I build it badly, find out why it is bad, and build it again. It is slow, and it is humbling, and it is the only method that has ever worked for me. Sometimes the thing is a website, sometimes a robotic arm, sometimes just a hard subject I read about until it stops frightening me.</p>
            <a className="textLink" href="/#projects">See what I’m building →</a>
          </div>
        </div>
      </section>

      <footer className="footer shell"><span>© 2026 Stefan Cutler</span><div className="footerLinks"><a href="/privacy">Privacy</a><a href="/">Back home ↑</a></div></footer>
    </main>
  );
}
