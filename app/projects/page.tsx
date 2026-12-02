import type { Metadata } from 'next';
import TopicShell from '../components/TopicShell';
import { projects } from './projects';

export const metadata: Metadata = {
  title: 'Current Projects — Stefan Cutler',
  description: 'Current software, robotics, engineering, and fabrication projects by Stefan Cutler.',
  openGraph: { images: [] },
  twitter: { images: [] },
};

export default function ProjectsPage() {
  return (
    <TopicShell eyebrow="Work in progress" title="Projects" intro="What I am building now, and the two things I have managed to finish. Each one has its own page, written as plainly as I could manage.">
      <div className="topicProjectGrid">
        {projects.map((project, index) => (
          <article className="topicProjectCard" key={project.slug}>
            <span>{String(index + 1).padStart(2, '0')} / {project.finished ? 'finished' : project.year.toLowerCase()}</span>
            <h2>{project.title}</h2>
            <p>{project.shortDescription}</p>
            <a href={`/projects/${project.slug}`}>Open project page →</a>
          </article>
        ))}
      </div>
    </TopicShell>
  );
}
