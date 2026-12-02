export type ProjectPhoto = {
  /** Path under /public, for example /projects/smart-mirror/front.jpg */
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  year: string;
  /** True once the thing is built. Finished projects are listed separately. */
  finished?: boolean;
  title: string;
  shortDescription: string;
  tools: string;
  role: string;
  overview: string;
  contribution: string[];
  experience: string[];
  currentFocus: string;
  nextStep: string;
  photos?: ProjectPhoto[];
  website?: { label: string; href: string };
  source?: { label: string; href: string };
};

export const projects: Project[] = [
  {
    slug: 'deck-deca-practice',
    year: 'In development',
    title: 'DECK — DECA practice app',
    shortDescription: 'A study app for DECA: practice tests, a question bank, event vocabulary, a roleplay every day, and a record of how you are doing.',
    tools: 'TypeScript · Next.js · Python · Supabase',
    role: 'Software contributor',
    overview: 'DECK is a DECA practice platform built by students. The Next.js side takes a large question bank and turns it into tests, vocabulary drills, daily roleplays and progress pages. Behind it, Python scripts that run offline generate the material and check it. I did not start the project. I joined it, which is a different and in some ways harder thing.',
    contribution: [
      'Rewrote the explanations students read, the messages in live roleplays, the wording of the instructional areas, and the developers page.',
      'Worked on the Python tools that check the question pools: they report how long the content runs, verify the bank, and catch the edge cases nobody had guarded against.',
      'Tied the work of generating content to the parts of the app a student actually looks at, which turned out to be fewer than we had assumed.',
    ],
    experience: [
      'How to work in a large shared repository without breaking what other people built. Mostly this means reading before touching.',
      'Following a single fault through Next.js routes, interface text, JSON data and Python scripts until I found where it really lived.',
      'Not trusting generated content because it looks finished. A machine can be confidently wrong, and so can I; the checks are for both of us.',
      'Writing for students who are short of time and nervous. Every unnecessary word costs them something.',
    ],
    currentFocus: 'Better questions, clearer instructions, and practice material that can be trusted.',
    nextStep: 'Keep tightening the checks on the content, and make the feedback after each question worth reading.',
  },
  {
    slug: 'hydra-robotic-arm-controls',
    year: 'In development',
    title: 'Hydra robotic arm controls',
    shortDescription: 'The control system for a cable-driven arm: a Raspberry Pi and an Arduino, with calibration, encoder feedback, clutches and a safety watch.',
    tools: 'Python · Arduino / C++ · Raspberry Pi',
    role: 'Documentation and software contributor',
    overview: 'Hydra is a robotic arm driven by cables and controlled from a browser. It has one motor and a set of electronically switched clutches that decide which joint the motor moves. A Raspberry Pi runs the interface and the control service; an Arduino does the timing-sensitive work and reads the encoders. It is an arm that can hurt itself, and the people near it, if the software is careless.',
    contribution: [
      'Turned a pile of dense notes into a technical README that a stranger could follow: setup, architecture, calibration, controls and safety.',
      'Traced the whole chain from the browser, through Flask and Socket.IO, over the serial link, into the Arduino firmware and out to the encoders, motor and solenoids.',
      'Wrote down the safeguards: the watchdogs, the limits, what must be calibrated before anything moves, and how it shuts down safely.',
    ],
    experience: [
      'Understanding a system before trying to change it or explain it. This is slower, and it is the only honest way.',
      'Describing embedded control clearly enough that another person can set the arm up and fix it without me in the room.',
      'Watching a click in a browser become a movement in the world, by way of Python, serial messages, C++, GPIO pins and sensors.',
      'Treating the safety notes as part of the engineering, not something added at the end out of a sense of duty.',
    ],
    currentFocus: 'Making the control stack understandable, repeatable, and safer to run while it is still being developed.',
    nextStep: 'Keep the documentation true as the control logic, calibration and hardware change underneath it.',
  },
  {
    slug: 'stackwise-tolerance-calculator',
    year: 'In development',
    title: 'Stackwise tolerance calculator',
    shortDescription: 'A tool in the browser for working out how small errors in parts add up to a large error in the assembly.',
    tools: 'TypeScript · Next.js · Engineering math',
    role: 'Lead developer and product owner',
    overview: 'Every part is made slightly wrong. The question is whether the errors cancel out or pile up. Stackwise helps an engineer find out. It handles signed tolerance chains, worst-case and RSS analysis, Monte Carlo simulation, mixed units, rankings of which part contributes most, capability figures, saved projects, imports and reports you can export.',
    contribution: [
      'Decided what it should be, then built the interface, the analysis, the brand, the documentation and the pages around it.',
      'Arranged it so a simple stack stays simple, and the heavier tools (distributions, correlation, yield, sensitivity, optimisation) appear only when someone asks for them.',
      'Made every calculation visible, and said plainly that it is a first check, not a substitute for a proper GD&T review. A tool that overstates itself is worse than no tool.',
    ],
    experience: [
      'Turning engineering maths into something that explains its answer instead of just announcing it.',
      'Keeping a growing program in order: calculations, imports, charts, reports, storage and layouts for every screen size.',
      'Building guard rails for decisions that end up as real metal parts, where a wrong number has a cost.',
      'Being responsible both for how it works and for how it is described, and finding the second harder than I expected.',
    ],
    currentFocus: 'Adding deeper analysis without making the first five minutes any harder.',
    nextStep: 'Test it against more real jobs, and shorten the distance between a result and a decision someone can act on.',
    website: { label: 'Visit the Stackwise website', href: '/stackwise' },
  },
  {
    slug: 'modular-robotic-arm',
    year: 'Research phase',
    title: 'Modular robotic arm',
    shortDescription: 'Research into a cheaper arm whose software works out how to move and grip, whatever pieces it has been built from.',
    tools: 'Robotics · Machine learning · Mechanical design',
    role: 'Machine-learning and software research',
    overview: 'The idea is an arm with one motor and electromagnetic clutches that hand the motor from joint to joint. The sections can be swapped, so the arm changes shape, and the software has to notice what it has become and move accordingly. It is still an idea. I would rather say so than pretend otherwise.',
    contribution: [
      'Working out how control software could sequence one motor and several clutches into movement that is actually useful.',
      'Looking at simulation and training methods that might carry over between arms of different lengths, joint counts and layouts.',
      'Translating the mechanical limits into the states, actions, rewards and safety limits a learned controller would need.',
    ],
    experience: [
      'Starting a machine-learning problem from the physical requirements, not from a model I happened to like.',
      'Seeing training data, simulation, hardware and testing as one pipeline, where a weakness anywhere shows up everywhere.',
      'Weighing cheaper mechanics against the extra work they push onto the software. Nothing is free; the cost only moves.',
      'Planning experiments for something that does not exist yet, which takes a certain humility.',
    ],
    currentFocus: 'Defining the control problem and how to simulate it, before choosing how to train anything.',
    nextStep: 'Build a small simulated joint and clutch, and use it to compare hand-written rules against learned control.',
  },
  {
    slug: 'click-beetle-wooden-hopper',
    year: 'Finished',
    finished: true,
    title: 'Click-beetle wooden hopper',
    shortDescription: 'A wooden mechanism that jumps the way a click beetle does: it loads, latches, and lets go all at once.',
    tools: 'Biomimicry · Mechanism design · Wood fabrication',
    role: 'Designer and builder',
    overview: 'A click beetle on its back bends at a hinge in its thorax, locks itself in place, stores energy in the bend, and then releases it so fast that it strikes the ground and throws itself into the air. I wanted to see whether that sequence could be built out of wood. It could. The hopper is finished.',
    contribution: [
      'Broke the beetle’s jump into stages and gave each one a mechanical job: loading, storing energy, latching, releasing, striking and taking off.',
      'Built it in wood, so the geometry, the joints and the release could be cut, tried and cut again without much ceremony.',
      'Tested it for the things that matter in a jump: whether it repeats, how high it goes, whether it stays upright, and how the timing of the release changes the launch.',
    ],
    experience: [
      'Borrowing how an animal moves, not just how it looks. Copying the shape of a beetle would have taught me nothing.',
      'Taking a movement too fast to see and breaking it into steps slow enough to understand.',
      'Connecting stored elastic energy, the push of the ground, rotation and takeoff to something I could hold in my hands.',
      'Learning by building, watching, measuring and failing, in roughly that order, several times.',
    ],
    currentFocus: 'Finished. It loads, latches, releases and jumps.',
    nextStep: 'Nothing planned. If I go back to it, it will be to make the jump higher and more repeatable.',
  },
  {
    slug: 'smart-mirror',
    year: 'Finished',
    finished: true,
    title: 'Smart mirror',
    shortDescription: 'A two-way mirror with a screen hidden behind it, showing the day’s useful information, run by a small, cheap computer.',
    tools: 'Single-board computers · Linux · Web dashboards · Woodworking',
    role: 'Designer and builder',
    overview: 'A two-way mirror, a monitor, a small computer and a wooden frame. Where the screen is bright, the light shows through the glass; where it is dark, you see only your own face. So it is an ordinary mirror until it isn’t, and then it tells you the time, the weather, the day’s calendar, reminders and the news. It is finished.',
    contribution: [
      'Planned the whole stack from front to back: mirror, monitor, computer, power, mounting, ventilation, backing and frame.',
      'Compared the Raspberry Pi with cheaper boards such as the Orange Pi Zero 3, and with old laptops and mini PCs, before choosing.',
      'Set up the software on Linux with a full-screen dashboard, designed so it can still be read through the glass.',
      'Left room for later additions: sensors, LEDs, voice control, or an Arduino for anything physical.',
    ],
    experience: [
      'Judging a part by what it costs over the whole project, including the documentation and the hours, not by the price on the box.',
      'Holding woodworking, screens, power, heat, Linux and web software in my head at once, and noticing which one I had forgotten.',
      'Designing an interface for a surface that swallows half the light. Contrast is not a matter of taste here; it is a matter of whether you can read it.',
      'Building the plain useful version first, and resisting the extras until it worked.',
    ],
    currentFocus: 'Finished. It does what a mirror does, and a little more.',
    nextStep: 'Nothing planned. The extras I left room for are still waiting, and so am I.',
  },
];

export const currentProjects = projects.filter((p) => !p.finished);
export const finishedProjects = projects.filter((p) => p.finished);

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
