'use client';

/*
 * The title screen. The letters of my name hang on vines in front of a
 * pixel-art jungle. Each letter takes three clicks: the first two crack it and loosen
 * its string, the third cuts the string and it falls. Everything after that
 * is real rigid-body physics (Matter.js): letters swing, tumble, knock into
 * each other and pile up wherever they come to rest. Nothing is snapped or
 * straightened by hand.
 *
 * Every hard landing shakes the screen and lengthens a crack in the ground.
 * Once every letter is down and has settled, the ground itself quakes, the
 * floor gives way, and the screen splits along the crack to show the site.
 *
 * Once seen, the intro stays away for the rest of the browser session.
 * Visiting /?intro plays it again.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

const WORDS = ['STEFAN', 'CUTLER'];
const HITS_TO_DROP = 3;
const STORAGE_KEY = 'stefan-intro-seen';
const STEP_MS = 1000 / 120; // fixed physics step, so results don't depend on frame rate
const GROUND_RATIO = 0.86; // ground line, as a share of screen height

// Each word with its letters numbered across the whole name.
const ROWS = WORDS.map((word, w) => {
  const start = WORDS.slice(0, w).join('').length;
  return { word, letters: word.split('').map((ch, c) => ({ ch, i: start + c })) };
});
const TOTAL = WORDS.join('').length;

// -1 or 1, at random.
const randomSide = () => (Math.random() < 0.5 ? -1 : 1);

const introAlreadySeen = () => document.documentElement.classList.contains('intro-seen');

type Phase = 'play' | 'quake' | 'split';

type Letter = {
  el: HTMLButtonElement;
  body: Matter.Body;
  string: Matter.Constraint | null;
  line: SVGLineElement | null;
  hits: number;
  touchedDown: boolean; // has hit the ground or the pile since being cut
  // Centre of the button in its normal page layout. The physics body's
  // position is drawn as an offset from this.
  homeX: number;
  homeY: number;
};

// Seeded random so the crack shape is stable within one visit.
function makeRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// The crack runs top to bottom in a 0-1000 box. Returns points top first.
function makeCrack(groundY: number): [number, number][] {
  const rand = makeRandom(Math.floor(Math.random() * 1e6) + 1);
  const pts: [number, number][] = [];
  let x = 500;
  for (let y = 0; y <= 1000; y += 34) {
    pts.push([x, y]);
    x = Math.min(570, Math.max(430, x + (rand() - 0.5) * 70));
  }
  const i = pts.findIndex(([, y]) => y >= groundY);
  if (i > 0) pts.splice(i, 0, [pts[i - 1][0], groundY]);
  pts[pts.length - 1][1] = 1000;
  return pts;
}

const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

// Centre of an element relative to the stage, from layout offsets
// (which ignore transforms, so this is always the untouched position).
function homeCentre(el: HTMLElement, stage: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = el; node && node !== stage; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight };
}

export default function TitleGate() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<Phase>('play');
  const [crack, setCrack] = useState<{ up: string; down: string; left: string; right: string } | null>(null);
  const [hintGone, setHintGone] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const stringsRef = useRef<SVGSVGElement>(null);
  const crackUpRef = useRef<SVGPathElement>(null);
  const crackDownRef = useRef<SVGPathElement>(null);
  const lettersRef = useRef<Letter[]>([]);
  const engineRef = useRef<Matter.Engine | null>(null);
  const groundRef = useRef<Matter.Body | null>(null);
  const wallsRef = useRef<Matter.Body[]>([]);
  const phaseRef = useRef<Phase>('play');
  const shakeRef = useRef(0);
  const progressRef = useRef(0);
  const finishingRef = useRef(false);

  const setCrackProgress = useCallback((p: number) => {
    progressRef.current = Math.max(progressRef.current, p);
    const q = progressRef.current;
    // The lower crack opens first, then the upper one races up the screen.
    const down = Math.min(1, q * 2.2);
    const up = Math.max(0, Math.min(1, (q - 0.3) / 0.7));
    if (crackDownRef.current) crackDownRef.current.style.strokeDashoffset = String(1 - down);
    if (crackUpRef.current) crackUpRef.current.style.strokeDashoffset = String(1 - up);
  }, []);

  // The floor gives way: everything falls into the gap and the halves part.
  const finish = useCallback(() => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    phaseRef.current = 'split';
    setPhase('split');
    setCrackProgress(1);
    const engine = engineRef.current;
    if (engine) {
      if (groundRef.current) Matter.Composite.remove(engine.world, groundRef.current);
      for (const wall of wallsRef.current) Matter.Composite.remove(engine.world, wall);
      const mid = window.innerWidth / 2;
      for (const l of lettersRef.current) {
        if (l.string) {
          Matter.Composite.remove(engine.world, l.string);
          l.string = null;
          l.line?.remove();
          l.el.classList.add('isCut');
        }
        Matter.Sleeping.set(l.body, false);
        const away = l.body.position.x < mid ? -1 : 1;
        Matter.Body.setVelocity(l.body, { x: l.body.velocity.x + away * (1.5 + Math.random() * 2), y: l.body.velocity.y - 2 - Math.random() * 3 });
        Matter.Body.setAngularVelocity(l.body, l.body.angularVelocity + (Math.random() - 0.5) * 0.15);
      }
    }
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* storage blocked */ }
    window.setTimeout(() => {
      document.documentElement.classList.add('intro-seen');
      setVisible(false);
    }, 1500);
  }, [setCrackProgress]);

  useEffect(() => {
    // Returning visitors: the page script already hid the intro with CSS.
    if (!visible || introAlreadySeen()) return;
    const stage = stageRef.current;
    const stringsSvg = stringsRef.current;
    if (!stage || !stringsSvg) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const { Engine, Bodies, Body, Composite, Constraint, Events } = Matter;
    const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    engine.gravity.y = 1.15;
    engineRef.current = engine;

    let W = stage.offsetWidth;
    let H = stage.offsetHeight;
    let groundY = H * GROUND_RATIO;

    // Ground and side walls. The ground is thick so nothing tunnels through it.
    const ground = Bodies.rectangle(W / 2, groundY + 200, W * 3, 400, { isStatic: true, friction: 0.9, label: 'ground' });
    const wallL = Bodies.rectangle(-100, H / 2, 200, H * 4, { isStatic: true, label: 'wall' });
    const wallR = Bodies.rectangle(W + 100, H / 2, 200, H * 4, { isStatic: true, label: 'wall' });
    groundRef.current = ground;
    wallsRef.current = [wallL, wallR];
    Composite.add(engine.world, [ground, wallL, wallR]);

    // One body and one string per letter, built from where CSS laid it out.
    const svgNS = 'http://www.w3.org/2000/svg';
    const buttons = Array.from(stage.querySelectorAll<HTMLButtonElement>('.titleLetter'));
    lettersRef.current = buttons.map((el) => {
      const home = homeCentre(el, stage);
      const body = Bodies.rectangle(home.x, home.y, home.w, home.h, {
        chamfer: { radius: 3 },
        density: 0.004,
        friction: 0.7,
        frictionStatic: 0.9,
        frictionAir: 0.012,
        restitution: 0.12,
        sleepThreshold: 50,
        label: 'letter',
      });
      // A tiny push so the hanging letters drift instead of sitting dead still.
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.004);
      const top = home.y - home.h / 2;
      const string = Constraint.create({
        pointA: { x: home.x, y: -20 },
        bodyB: body,
        pointB: { x: 0, y: -home.h / 2 },
        length: top + 20,
        stiffness: 0.9,
        damping: 0.02,
      });
      const line = document.createElementNS(svgNS, 'line');
      stringsSvg.appendChild(line);
      Composite.add(engine.world, [body, string]);
      return { el, body, string, line, hits: 0, touchedDown: false, homeX: home.x, homeY: home.y };
    });

    const byBody = new Map(lettersRef.current.map((l) => [l.body.id, l]));

    // The crack, sized to the ground line.
    const crackPts = makeCrack(GROUND_RATIO * 1000);
    const split = crackPts.findIndex(([, y]) => y === GROUND_RATIO * 1000);
    const poly = crackPts.map(([x, y]) => [(x / 10).toFixed(2), (y / 10).toFixed(2)]);
    setCrack({
      up: toPath(crackPts.slice(0, split + 1).reverse()),
      down: toPath(crackPts.slice(split)),
      left: `polygon(0 0, ${poly.map(([x, y]) => `${(Number(x) + 0.4).toFixed(2)}% ${y}%`).join(', ')}, 0 100%)`,
      right: `polygon(100% 0, ${poly.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 100% 100%)`,
    });

    const spawnDust = (cx: number, cy: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const d = document.createElement('span');
        d.className = 'titleDust';
        const size = 3 + Math.random() * 6;
        d.style.left = `${cx + (Math.random() - 0.5) * 40}px`;
        d.style.top = `${cy - size}px`;
        d.style.width = d.style.height = `${size}px`;
        d.style.setProperty('--dx', `${(Math.random() - 0.5) * 200}px`);
        d.style.setProperty('--dy', `${-25 - Math.random() * 80}px`);
        d.addEventListener('animationend', () => d.remove());
        stage.appendChild(d);
      }
    };

    // Impacts: shake by how hard things actually hit.
    let landedCount = 0;
    Events.on(engine, 'collisionStart', (event) => {
      for (const pair of event.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const rel = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
        const la = byBody.get(a.id);
        const lb = byBody.get(b.id);
        // A cut letter counts as down once it hits the ground or a letter already down.
        for (const [l, other] of [[la, b], [lb, a]] as const) {
          if (!l || l.string || l.touchedDown || phaseRef.current === 'split') continue;
          const otherLetter = byBody.get(other.id);
          if (other.label === 'ground' || (otherLetter && otherLetter.touchedDown)) {
            l.touchedDown = true;
            landedCount += 1;
            setCrackProgress((landedCount / TOTAL) * 0.85);
          }
        }
        if (rel < 3) continue;
        const weight = 1 + landedCount * 0.25;
        shakeRef.current = Math.min(26, shakeRef.current + rel * 0.55 * weight);
        const contact = pair.collision.supports[0] ?? a.position;
        spawnDust(contact.x, contact.y, Math.min(14, Math.round(rel * 0.8 + landedCount)));
      }
    });

    // Once everything is cut, wait for the pile to settle, then quake.
    let quakeAt = 0;
    let settledFor = 0;
    let lastCutAt = 0;
    const checkSettled = (now: number, dt: number) => {
      if (phaseRef.current !== 'play' || lettersRef.current.some((l) => l.string)) return;
      if (!lastCutAt) lastCutAt = now;
      const calm = lettersRef.current.every((l) => l.body.isSleeping || (l.body.speed < 0.25 && Math.abs(l.body.angularVelocity) < 0.01));
      settledFor = calm ? settledFor + dt : 0;
      // Give up waiting after a few seconds in case something keeps rocking.
      if (settledFor > 350 || now - lastCutAt > 4500) {
        phaseRef.current = 'quake';
        setPhase('quake');
        quakeAt = now;
        for (const l of lettersRef.current) Matter.Sleeping.set(l.body, false);
      }
    };

    const onResize = () => {
      const oldW = W;
      W = stage.offsetWidth;
      H = stage.offsetHeight;
      const dy = H * GROUND_RATIO - groundY;
      groundY = H * GROUND_RATIO;
      Body.setPosition(ground, { x: W / 2, y: groundY + 200 });
      Body.setPosition(wallR, { x: W + 100, y: H / 2 });
      // Move the string anchors with the layout; settled letters ride the ground.
      for (const l of lettersRef.current) {
        const home = homeCentre(l.el, stage);
        l.homeX = home.x;
        l.homeY = home.y;
        if (l.string && l.string.pointA) l.string.pointA.x = home.x;
        else if (l.touchedDown) Body.setPosition(l.body, { x: l.body.position.x * (W / oldW), y: l.body.position.y + dy });
      }
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const frame = Math.min(100, now - last);
      last = now;
      acc += frame;

      // During the quake the ground itself shakes, so the pile really jumps.
      if (phaseRef.current === 'quake') {
        const t = now - quakeAt;
        const amp = Math.min(1, t / 400) * 7;
        Body.setPosition(ground, { x: W / 2 + Math.sin(t / 23) * amp, y: groundY + 200 + Math.sin(t / 17) * amp * 0.8 });
        shakeRef.current = Math.max(shakeRef.current, 11);
        setCrackProgress(0.85 + Math.min(0.15, t / 9000));
        if (t > 1700) finish();
      }

      let steps = 0;
      while (acc >= STEP_MS && steps < 12) {
        Matter.Engine.update(engine, STEP_MS);
        acc -= STEP_MS;
        steps += 1;
      }
      if (steps === 12) acc = 0;
      checkSettled(now, frame);

      // Draw: each button is moved from its layout spot to its body's spot.
      for (const l of lettersRef.current) {
        const { x, y } = l.body.position;
        l.el.style.transform = `translate3d(${(x - l.homeX).toFixed(1)}px, ${(y - l.homeY).toFixed(1)}px, 0) rotate(${l.body.angle.toFixed(4)}rad)`;
        if (l.string && l.line && l.string.pointA && l.string.pointB) {
          const c = Math.cos(l.body.angle);
          const s = Math.sin(l.body.angle);
          const pb = l.string.pointB;
          l.line.setAttribute('x1', l.string.pointA.x.toFixed(1));
          l.line.setAttribute('y1', l.string.pointA.y.toFixed(1));
          l.line.setAttribute('x2', (x + pb.x * c - pb.y * s).toFixed(1));
          l.line.setAttribute('y2', (y + pb.x * s + pb.y * c).toFixed(1));
        }
      }

      // Screen shake.
      shakeRef.current *= Math.exp(-frame / 160);
      const amp = shakeRef.current * (reduced ? 0.15 : 1);
      if (amp > 0.2) {
        const ox = (Math.random() - 0.5) * 2 * amp;
        const oy = (Math.random() - 0.5) * 2 * amp;
        stage.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) rotate(${((Math.random() - 0.5) * amp * 0.04).toFixed(3)}deg)`;
      } else if (stage.style.transform) {
        stage.style.transform = '';
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      Events.off(engine, 'collisionStart');
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      stringsSvg.replaceChildren();
    };
  }, [visible, finish, setCrackProgress]);

  // Escape skips the intro.
  useEffect(() => {
    if (!visible || introAlreadySeen()) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, finish]);

  // Lock page scroll while the intro is up.
  useEffect(() => {
    if (!visible || introAlreadySeen()) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; };
  }, [visible]);

  const hitLetter = (index: number) => {
    const engine = engineRef.current;
    const l = lettersRef.current[index];
    if (!engine || !l || !l.string || phaseRef.current !== 'play') return;
    l.hits += 1;
    l.el.dataset.hits = String(l.hits);
    setHintGone(true);
    Matter.Sleeping.set(l.body, false);
    // Knock it sideways a little, as if struck.
    const side = randomSide();
    Matter.Body.setVelocity(l.body, { x: l.body.velocity.x + side * 1.6, y: l.body.velocity.y + 1.2 });
    Matter.Body.setAngularVelocity(l.body, l.body.angularVelocity + side * 0.03);
    if (l.hits < HITS_TO_DROP) {
      // The string slips a little with each hit.
      l.string.length += 10;
      shakeRef.current = Math.max(shakeRef.current, 1.5);
      return;
    }
    Matter.Composite.remove(engine.world, l.string);
    l.string = null;
    l.line?.classList.add('isSnapped');
    const line = l.line;
    window.setTimeout(() => line?.remove(), 300);
    l.line = null;
    l.el.classList.add('isCut');
    l.el.setAttribute('aria-pressed', 'true');
  };

  if (!visible) return null;

  return (
    <div className={`titleGate${phase === 'split' ? ' isSplit' : ''}${phase === 'quake' ? ' isQuake' : ''}`} role="dialog" aria-modal="true" aria-label="Title screen. Drop each letter of Stefan Cutler to enter the site.">
      <div className="titleStage" ref={stageRef}>
        <div className="titlePanel titlePanelLeft" style={crack ? { clipPath: crack.left } : undefined} />
        <div className="titlePanel titlePanelRight" style={crack ? { clipPath: crack.right } : undefined} />

        {crack && (
          <svg className="titleCrack" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            <path ref={crackDownRef} d={crack.down} pathLength={1} vectorEffect="non-scaling-stroke" />
            <path ref={crackUpRef} d={crack.up} pathLength={1} vectorEffect="non-scaling-stroke" />
          </svg>
        )}

        <svg className="titleStrings" ref={stringsRef} aria-hidden="true" />

        <div className="titleName">
          {ROWS.map(({ word, letters }) => (
            <span className="titleWord" key={word}>
              {letters.map(({ ch, i }) => (
                <button
                  type="button"
                  className="titleLetter"
                  key={`${word}-${i}`}
                  onClick={() => hitLetter(i)}
                  aria-label={`Letter ${ch}. Click three times to drop it.`}
                  aria-pressed="false"
                >
                  <span className="titleGlyph">{ch}</span>
                </button>
              ))}
            </span>
          ))}
        </div>

        <div className="titleGround" aria-hidden="true" />

        <p className={`titleHint${hintGone ? ' isGone' : ''}`}>Click each letter three times to drop it.</p>
      </div>

      <button type="button" className="titleSkip" onClick={finish}>Skip the intro <kbd>Esc</kbd></button>
    </div>
  );
}
