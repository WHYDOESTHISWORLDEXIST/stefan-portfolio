import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getProject, projects } from '../projects';

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: `${project.title} — Stefan Cutler`,
    description: project.shortDescription,
    openGraph: { images: [] },
    twitter: { images: [] },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const currentIndex = projects.findIndex(({ slug }) => slug === project.slug);
  const nextProject = projects[(currentIndex + 1) % projects.length];

  return (
    <main id="top" className="projectPage">
      <nav className="nav shell" aria-label="Project navigation">
        <a className="chalkMark" href="/" aria-label="Stefan Cutler, home">sc</a>
        <a className="returnButton" href="/projects">← All projects</a>
      </nav>

      <header className="projectStoryHero shell">
        <p className="eyebrow">{project.finished ? 'Finished' : `Still being built · ${project.year.toLowerCase()}`}</p>
        <h1>{project.title}</h1>
        <p className="projectStoryLead">{project.shortDescription}</p>
        <dl className="projectFacts">
          <div><dt>What I was</dt><dd>{project.role}</dd></div>
          <div><dt>What it took</dt><dd>{project.tools}</dd></div>
        </dl>
      </header>

      <article className="projectStory shell">
        <section><p className="storyLabel">01</p><div><h2>What it is</h2><p>{project.overview}</p></div></section>
        {project.photos && project.photos.length > 0 && (
          <section>
            <p className="storyLabel">Photos</p>
            <div className="storyPhotos">
              {project.photos.map((photo) => (
                <figure className="taped storyPhoto" key={photo.src}>
                  <span className="tape tapeL" aria-hidden="true" />
                  <span className="tape tapeR" aria-hidden="true" />
                  <Image src={photo.src} width={photo.width} height={photo.height} sizes="(max-width: 700px) 90vw, 420px" alt={photo.alt} />
                  {photo.caption && <figcaption>{photo.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
        <section><p className="storyLabel">02</p><div><h2>What I actually did</h2><ul>{project.contribution.map((item) => <li key={item}>{item}</li>)}</ul></div></section>
        <section><p className="storyLabel">03</p><div><h2>What it taught me</h2><ul>{project.experience.map((item) => <li key={item}>{item}</li>)}</ul></div></section>
        <section><p className="storyLabel">04</p><div><h2>Where it stands</h2><h3>{project.finished ? 'Now' : 'Right now'}</h3><p>{project.currentFocus}</p><h3>{project.finished ? 'If I go back to it' : 'Next'}</h3><p>{project.nextStep}</p><div className="storyLinks">{project.website && <a className="storySource" href={project.website.href} target="_blank" rel="noreferrer">{project.website.label} ↗</a>}{project.source && <a className="storySource" href={project.source.href} target="_blank" rel="noreferrer">{project.source.label} ↗</a>}</div></div></section>
      </article>

      <aside className="nextProject shell">
        <p>And then there is</p>
        <a href={`/projects/${nextProject.slug}`}>{nextProject.title} <span>→</span></a>
      </aside>
      <footer className="footer shell"><span>© 2026 Stefan Cutler</span><div className="footerLinks"><a href="/privacy">Privacy</a><a href="/projects">Project index</a></div></footer>
    </main>
  );
}
