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
    <TopicShell eyebrow="Work in progress" title="Current projects" intro="What I am building, researching, and learning from right now. Select a project for the full story.">
      <div className="topicProjectGrid">
        {projects.map((project, index) => (
          <article className="topicProjectCard" key={project.slug}>
            <span>{String(index + 1).padStart(2, '0')} / {project.year}</span>
            <h2>{project.title}</h2>
            <p>{project.shortDescription}</p>
            <a href={`/projects/${project.slug}`}>Open project page →</a>
          </article>
        ))}
      </div>
    </TopicShell>
  );
}
