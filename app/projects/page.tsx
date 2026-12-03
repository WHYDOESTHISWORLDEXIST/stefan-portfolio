import type { Metadata } from 'next';
import TopicShell from '../components/TopicShell';
import { currentProjects, finishedProjects, type Project } from './projects';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Software, robotics, engineering and fabrication projects by Stefan Cutler, finished and in progress.',
};

function Card({ project }: { project: Project }) {
  return (
    <article className="topicProjectCard">
      <p className={`statusTag${project.finished ? ' isFinished' : ''}`}>{project.finished ? '✓ Finished' : project.year}</p>
      <h2>{project.title}</h2>
      <p>{project.shortDescription}</p>
      <div className="cardLinks">
        <a className="cardButton" href={`/projects/${project.slug}`}>Read about it →</a>
        {project.website && project.website.href !== '/' && <a className="textLink" href={project.website.href} target="_blank" rel="noreferrer">{project.website.label} ↗</a>}
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  return (
    <TopicShell eyebrow="Built and being built" title="Projects" intro="What I have finished, and what I am still building. Each one has its own page, written as plainly as I could manage.">
      <h2 className="groupHead" id="finished">Finished</h2>
      <div className="topicProjectGrid">
        {finishedProjects.map((project) => <Card key={project.slug} project={project} />)}
      </div>
      <h2 className="groupHead" id="in-progress">Still being built</h2>
      <div className="topicProjectGrid">
        {currentProjects.map((project) => <Card key={project.slug} project={project} />)}
      </div>
    </TopicShell>
  );
}
