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
    website: { label: 'Use Stackwise in your browser', href: '/stackwise' },
  },
  {
    slug: 'this-website',
    year: 'Live',
    title: 'This website',
    shortDescription: 'The site you are on: my résumé laid out as a climb up a real Mount Rainier, built from elevation data and drawn in the browser.',
    tools: 'TypeScript · Next.js · three.js · Cloudflare Workers',
    role: 'Designer and developer',
    overview: 'A portfolio is usually a list. I wanted one you could walk. The mountain is Mount Rainier, made from real elevation data; the trail up it is invented, one stop for each part of my résumé, with a path off to each thing I have done. The whole site, and Stackwise beside it, runs on Cloudflare Workers.',
    contribution: [
      'Wrote a script that fetches the real elevation tiles, lays out the trail and its branches so no two signs crowd each other, and bakes the light, shadow and trail maps the browser needs.',
      'Built the 3D scene in three.js: terrain shaded by height and slope, a forest, a sky, a cloud collar near the summit, and signs that always turn to face you.',
      'Made it hold up on phones with lighter terrain files and a smaller scene, and kept a plain-text version of everything for screen readers and for browsers without 3D.',
      'Designed the pages around it, including the falling-letters intro, and put the whole thing on Cloudflare Workers next to Stackwise.',
    ],
    experience: [
      'Making something look real by getting the boring parts right: light, haze, scale, and where a trail would actually go.',
      'Fitting a 3D scene into the time and memory a cheap phone has to spare, which is less than I hoped.',
      'Writing a page for two readers at once: the one who wants to explore, and the one who wants the facts in thirty seconds.',
      'Shipping something public, and then finding out what it looks like on screens I do not own.',
    ],
    currentFocus: 'Live. It changes whenever my résumé does.',
    nextStep: 'Photographs of the finished projects, and a closer look on real phones.',
    website: { label: 'Back to the mountain', href: '/' },
    source: { label: 'Source on GitHub', href: 'https://github.com/WHYDOESTHISWORLDEXIST/stefan-portfolio' },
  },
  {
    slug: 'fragrance-finder',
    year: 'Live',
    title: 'Fragrance Finder',
    shortDescription: 'A quiz that helps my friends pick a perfume, built one ticket at a time by a team of five AI agents that I directed.',
    tools: 'TypeScript · React · Hono · Cloudflare Workers and D1 · Jira-format tickets',
    role: 'Owner: set the brief, ran the board, directed the team',
    overview: 'You answer ten questions and get a list of perfumes, best fit first, each with a plain reason for being there. Ten more questions narrow it further, and a deck of cards explains the notes to anyone who has never heard of them. It keeps nothing about the people who use it. The quiz is the part you see. The part I learned most from is how the work was organised.',
    contribution: [
      'Wrote down what I wanted, and settled what the site should ask, in what order, and for whom. That became the brief every ticket answers to.',
      'Ran the work as 27 tickets in Jira’s format. Each has an owner, a status, the tickets it depends on, acceptance criteria, and steps for testing it. The board lives beside the code, with a file ready to import into Jira.',
      'Split the work between five AI agents: a project manager, an architect, a developer, a tester and a reviewer. A ticket passes through them in that order, and closes only when there is proof for every criterion.',
      'Kept commits tied to their tickets, so almost any line can be traced back to the reason it was written.',
      'Kept asking for more small perfume houses. The catalog has 327 scents now, and each niche one says who makes it.',
    ],
    experience: [
      'Writing down what “done” means before the work starts. Most arguments about whether a thing is finished are really about this.',
      'Putting work in the right order. A ticket that depends on another is not late; it is waiting, and the board should say so.',
      'Leaving things out on purpose. Accounts, live prices and bottle photos each have a ticket in the backlog, where they can wait without being forgotten.',
      'Checking what the agents claim. Of the first 47 lines written about perfume makers, 18 had to be rewritten once a second reader looked.',
    ],
    currentFocus: 'Live. New scents still come in through the same board.',
    nextStep: 'Move the board into Jira itself, and try the quiz on a real phone and with a screen reader. Each has its ticket.',
    website: { label: 'Take the quiz', href: 'https://fragrance-finder.stefan-cutler.workers.dev' },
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
    shortDescription: 'A Raspberry Pi 4 behind a two-way mirror, running MagicMirror², with a module I changed to show my Canvas assignments.',
    tools: 'Raspberry Pi 4 · MagicMirror² · JavaScript · Canvas API',
    role: 'Set it up and wrote the Canvas module',
    overview: 'A smart mirror is a two-way mirror with a screen behind it. Where the screen is bright, the light comes through the glass; where it is dark, you see only yourself. Most of the work had already been done by other people: MagicMirror² is an open-source program that draws the clock, weather and calendar for exactly this. I put it on a Raspberry Pi 4 and changed one module so it shows my school assignments from Canvas. It is finished.',
    contribution: [
      'Installed Raspberry Pi OS and MagicMirror² on a Raspberry Pi 4, and set it to start full-screen on its own whenever the Pi is switched on.',
      'Took an existing module and changed it to call the Canvas API with my access token, keep only assignments, and drop the announcements and other events Canvas sends along with them.',
      'Sorted the assignments by due date and showed them with the same fonts, sizes and layout as the rest of MagicMirror², so the new module looks as if it had always been there.',
    ],
    experience: [
      'Reading someone else’s code well enough to change one part of it without breaking the rest. Most of the time went on reading, not writing.',
      'Working with a real API: getting a token, reading the documentation, and finding that the data comes back with far more in it than you asked for.',
      'Matching an existing style instead of inventing my own. A module that looks different from its neighbours looks broken, even when it works.',
      'Knowing when not to build something. The program already did nearly everything I wanted; the honest job was the small part it didn’t.',
    ],
    currentFocus: 'Finished. It shows the time, the weather and what is due next.',
    nextStep: 'Nothing planned. If I go back to it, it will be to mark assignments that are already handed in.',
  },
];

export const currentProjects = projects.filter((p) => !p.finished);
export const finishedProjects = projects.filter((p) => p.finished);

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
