import ContactForm from './ContactForm';

export const metadata = {
  title: 'Contact — Stefan',
  description: 'Send Stefan a message or sign up for occasional project updates.',
};

export default function ContactPage() {
  return (
    <main className="contactPage" id="top">
      <nav className="nav shell" aria-label="Main navigation">
        <a className="returnButton" href="/">← Return home</a>
        <div className="navLinks"><a href="/about">About me</a><a href="/music">Music</a><a href="/support">Support</a><a href="mailto:stefan.cutler@gmail.com">Email</a></div>
      </nav>
      <section className="contactLayout shell">
        <div className="contactIntro">
          <p className="kicker">Contact</p>
          <h1>Write to me.</h1>
          <p>A question, a project, or an argument with something on this site. I read everything. The updates box is optional, and I won&apos;t think less of you either way.</p>
          <div className="contactAlternatives"><a href="mailto:stefan.cutler@gmail.com">stefan.cutler@gmail.com ↗</a><a href="https://www.linkedin.com/in/stefan-cutler-9015223b3" target="_blank" rel="noreferrer">LinkedIn ↗</a></div>
        </div>
        <ContactForm />
      </section>
      <footer className="footer shell"><span>© 2026 Stefan Cutler</span><div className="footerLinks"><a href="/privacy">Privacy</a><a href="/">Back home ↑</a></div></footer>
    </main>
  );
}
