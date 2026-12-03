export const metadata = {
  title: 'Lost in the jungle',
};

export default function NotFound() {
  return (
    <main className="lostPage">
      <div className="lostCard">
        <p className="kicker">404</p>
        <h1>This trail goes nowhere.</h1>
        <p>The page you wanted isn&apos;t here. It may have moved, or it may never have existed. Either way, the mountain is still where I left it.</p>
        <div className="lostLinks">
          <a className="backButton" href="/"><span className="backArrow" aria-hidden="true">←</span><span>Back to the mountain</span></a>
          <a className="textLink" href="/projects">See the projects</a>
        </div>
      </div>
    </main>
  );
}
