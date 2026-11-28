'use client';

/*
 * The title screen. The letters of my name hang on strings over a black
 * screen. Each letter takes three clicks: the first two crack it, the third
 * cuts its string and it falls. Every landing shakes the screen and lengthens
 * a crack in the ground. When the last letter lands, the quake splits the
 * screen in two and the halves slide away to show the site underneath.
 *
 * Once seen, the intro stays away for the rest of the browser session.
 * Visiting /?intro plays it again.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const WORDS = ['STEFAN', 'CUTLER'];
const HITS_TO_DROP = 3;
const GRAVITY = 2800; // px per second squared
const STORAGE_KEY = 'stefan-intro-seen';

// Each word with its letters numbered across the whole name.
const ROWS = WORDS.map((word, w) => {
  const start = WORDS.slice(0, w).join('').length;
  return { word, letters: word.split('').map((ch, c) => ({ ch, i: start + c })) };
});

// A random number between -spread/2 and spread/2.
const jitter = (spread: number) => (Math.random() - 0.5) * spread;

const introAlreadySeen = () => document.documentElement.classList.contains('intro-seen');

type Phase = 'play' | 'quake' | 'split';

type Letter = {
  el: HTMLButtonElement;
  hits: number;
  state: 'hang' | 'fall' | 'rest' | 'gone';
  landedOrder: number;
  // Natural layout box, measured from offsets (unaffected by transforms).
  left: number;
  top: number;
  w: number;
  h: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  restRot: number;
  bounced: boolean;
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
  // Make sure a point sits exactly on the ground line so both halves of the
  // crack grow out from where the letters land.
  const i = pts.findIndex(([, y]) => y >= groundY);
  if (i > 0) pts.splice(i, 0, [pts[i - 1][0], groundY]);
  pts[pts.length - 1][1] = 1000;
  return pts;
}

const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

export default function TitleGate() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<Phase>('play');
  const [crack, setCrack] = useState<{ up: string; down: string; left: string; right: string } | null>(null);
  const [hintGone, setHintGone] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const crackUpRef = useRef<SVGPathElement>(null);
  const crackDownRef = useRef<SVGPathElement>(null);
  const lettersRef = useRef<Letter[]>([]);
  const phaseRef = useRef<Phase>('play');
  const shakeRef = useRef(0);
  const quakeUntilRef = useRef(0);
  const landedRef = useRef(0);
  const progressRef = useRef(0);
  const floorRef = useRef(0);
  const reducedRef = useRef(false);
  const finishingRef = useRef(false);

  const total = WORDS.join('').length;

  const setCrackProgress = useCallback((p: number) => {
    progressRef.current = p;
    // The lower crack opens first, then the upper one races up the screen.
    const down = Math.min(1, p * 2.2);
    const up = Math.max(0, Math.min(1, (p - 0.3) / 0.7));
    if (crackDownRef.current) crackDownRef.current.style.strokeDashoffset = String(1 - down);
    if (crackUpRef.current) crackUpRef.current.style.strokeDashoffset = String(1 - up);
  }, []);

  const finish = useCallback(() => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    phaseRef.current = 'split';
    setPhase('split');
    setCrackProgress(1);
    // Everything still on screen falls into the gap.
    for (const l of lettersRef.current) {
      l.state = 'gone';
      l.vy = -150 - Math.random() * 250;
      l.vx = (l.left + l.w / 2 < window.innerWidth / 2 ? -1 : 1) * (80 + Math.random() * 160);
      l.vr = (Math.random() - 0.5) * 400;
      l.el.classList.add('isCut');
    }
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* storage blocked */ }
    window.setTimeout(() => {
      document.documentElement.classList.add('intro-seen');
      setVisible(false);
    }, 1500);
  }, [setCrackProgress]);

  // Measure letters, build the crack, run the physics loop.
  useEffect(() => {
    // Returning visitors: the page script already hid the intro with CSS.
    if (!visible || introAlreadySeen()) return;
    const stage = stageRef.current;
    const ground = groundRef.current;
    if (!stage || !ground) return;
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const buttons = Array.from(stage.querySelectorAll<HTMLButtonElement>('.titleLetter'));
    lettersRef.current = buttons.map((el) => ({
      el, hits: 0, state: 'hang', landedOrder: -1,
      left: 0, top: 0, w: 0, h: 0,
      x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, restRot: 0, bounced: false,
    }));

    const measure = () => {
      floorRef.current = ground.offsetTop;
      for (const l of lettersRef.current) {
        // Offsets are relative to the nearest positioned parent; walk up to the stage.
        let left = 0;
        let top = 0;
        for (let node: HTMLElement | null = l.el; node && node !== stage; node = node.offsetParent as HTMLElement | null) {
          left += node.offsetLeft;
          top += node.offsetTop;
        }
        l.left = left;
        l.top = top;
        l.w = l.el.offsetWidth;
        l.h = l.el.offsetHeight;
      }
      // Re-seat letters that had already landed, in the order they landed.
      const rested = lettersRef.current.filter((l) => l.state === 'rest').sort((a, b) => a.landedOrder - b.landedOrder);
      for (const l of rested) l.y = floorFor(l, -Infinity).floor - l.h - l.top;
    };

    // What is under this letter: the ground, or the top of a letter below it.
    // Only letters whose top is at or below the letter's previous bottom count,
    // so a letter never jumps up onto one it has already passed. A letter that
    // is still moving is returned as the carrier, and the one above rides on it.
    const floorFor = (l: Letter, prevBottom: number) => {
      let floor = floorRef.current;
      let carrier: Letter | null = null;
      const a0 = l.left + l.x + 4;
      const a1 = l.left + l.x + l.w - 4;
      for (const o of lettersRef.current) {
        if (o === l || (o.state !== 'rest' && o.state !== 'fall')) continue;
        if (l.state === 'rest' && (o.state !== 'rest' || o.landedOrder > l.landedOrder)) continue;
        const b0 = o.left + o.x;
        const b1 = b0 + o.w;
        if (a1 <= b0 || a0 >= b1) continue;
        const t = o.top + o.y;
        // A moving letter may have risen a little this frame, so allow more slack.
        if (t < prevBottom - (o.state === 'fall' ? o.h * 0.5 : 2)) continue;
        if (t < floor) {
          floor = t;
          carrier = o.state === 'fall' ? o : null;
        }
      }
      return { floor, carrier };
    };

    measure();
    const groundY = (floorRef.current / stage.offsetHeight) * 1000;
    const pts = makeCrack(groundY);
    const split = pts.findIndex(([, y]) => y === groundY);
    const upPts = pts.slice(0, split + 1).reverse();
    const downPts = pts.slice(split);
    const poly = pts.map(([x, y]) => `${(x / 10).toFixed(2)}% ${(y / 10).toFixed(2)}%`);
    setCrack({
      up: toPath(upPts),
      down: toPath(downPts),
      left: `polygon(0 0, ${poly.map((p) => p.replace(/^([\d.]+)%/, (_, n) => `${(Number(n) + 0.4).toFixed(2)}%`)).join(', ')}, 0 100%)`,
      right: `polygon(100% 0, ${poly.join(', ')}, 100% 100%)`,
    });

    const onResize = () => measure();
    window.addEventListener('resize', onResize);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const ph = phaseRef.current;

      for (const l of lettersRef.current) {
        if (l.state === 'fall' || l.state === 'gone') {
          const prevBottom = l.top + l.y + l.h;
          l.vy += GRAVITY * dt;
          l.y += l.vy * dt;
          l.x += l.vx * dt;
          l.rot += l.vr * dt;
          if (l.state === 'fall') {
            const { floor, carrier } = floorFor(l, prevBottom);
            if (l.top + l.y + l.h >= floor) {
              l.y = floor - l.h - l.top;
              if (carrier) {
                // Sitting on a letter that is still bouncing: move with it.
                l.vy = carrier.vy;
              } else if (!l.bounced && l.vy > 500) {
                impact(l, l.vy);
                l.bounced = true;
                l.vy = -l.vy * 0.24;
                l.vr *= -0.4;
                l.vx *= 0.4;
              } else {
                l.state = 'rest';
                l.vy = 0;
                l.vx = 0;
                l.vr = 0;
                if (!l.bounced) impact(l, 600);
                l.landedOrder = landedRef.current++;
                setCrackProgress(landedRef.current / total * 0.82);
                if (landedRef.current === total && phaseRef.current === 'play') {
                  window.setTimeout(startQuake, 450);
                }
              }
            }
          }
        } else if (l.state === 'rest') {
          l.rot += (l.restRot - l.rot) * Math.min(1, dt * 14);
        }
        l.el.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0) rotate(${l.rot.toFixed(2)}deg)`;
      }

      // Screen shake.
      if (ph === 'quake' && now < quakeUntilRef.current) {
        shakeRef.current = Math.max(shakeRef.current, 13);
        setCrackProgress(Math.min(1, progressRef.current + dt * 0.25));
      }
      shakeRef.current *= Math.exp(-dt * 6);
      const amp = shakeRef.current * (reducedRef.current ? 0.15 : 1);
      if (amp > 0.2) {
        const ox = (Math.random() - 0.5) * 2 * amp;
        const oy = (Math.random() - 0.5) * 2 * amp;
        stage.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) rotate(${((Math.random() - 0.5) * amp * 0.04).toFixed(3)}deg)`;
      } else if (stage.style.transform) {
        stage.style.transform = '';
      }

      raf = requestAnimationFrame(tick);
    };

    const impact = (l: Letter, speed: number) => {
      // Each landing hits harder than the last.
      const weight = 1 + landedRef.current * 0.35;
      shakeRef.current = Math.min(26, shakeRef.current + (speed / 2600) * 9 * weight);
      spawnDust(l.left + l.x + l.w / 2, l.top + l.y + l.h, Math.round(6 + weight * 3));
    };

    const spawnDust = (cx: number, cy: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const d = document.createElement('span');
        d.className = 'titleDust';
        const size = 3 + Math.random() * 6;
        d.style.left = `${cx + (Math.random() - 0.5) * 50}px`;
        d.style.top = `${cy - size}px`;
        d.style.width = d.style.height = `${size}px`;
        d.style.setProperty('--dx', `${(Math.random() - 0.5) * 220}px`);
        d.style.setProperty('--dy', `${-30 - Math.random() * 90}px`);
        d.addEventListener('animationend', () => d.remove());
        stage.appendChild(d);
      }
    };

    const startQuake = () => {
      if (finishingRef.current) return;
      phaseRef.current = 'quake';
      setPhase('quake');
      quakeUntilRef.current = performance.now() + 1700;
      window.setTimeout(finish, 1700);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [visible, total, finish, setCrackProgress]);

  // Lock page scroll while the intro is up.
  useEffect(() => {
    if (!visible || introAlreadySeen()) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; };
  }, [visible]);

  const hitLetter = (index: number) => {
    const l = lettersRef.current[index];
    if (!l || l.state !== 'hang' || phaseRef.current !== 'play') return;
    l.hits += 1;
    setHintGone(true);
    // Restart the jolt animation.
    l.el.classList.remove('isJolt');
    void l.el.offsetWidth;
    l.el.classList.add('isJolt');
    if (l.hits < HITS_TO_DROP) {
      l.el.dataset.hits = String(l.hits);
      l.y += 9;
      l.rot = jitter(6);
      shakeRef.current = Math.max(shakeRef.current, 1.5);
      return;
    }
    l.el.dataset.hits = String(l.hits);
    l.el.classList.add('isCut');
    l.el.setAttribute('aria-pressed', 'true');
    l.state = 'fall';
    l.vy = -160;
    l.vx = jitter(60);
    l.vr = jitter(220);
    l.restRot = jitter(14);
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

        <div className="titleName">
          {ROWS.map(({ word, letters }) => (
            <span className="titleWord" key={word}>
              {letters.map(({ ch, i }) => {
                return (
                  <button
                    type="button"
                    className="titleLetter"
                    key={`${word}-${i}`}
                    onClick={() => hitLetter(i)}
                    aria-label={`Letter ${ch}. Click three times to drop it.`}
                    aria-pressed="false"
                    style={{ ['--sway' as string]: `${2.6 + ((i * 37) % 11) / 10}s`, ['--delay' as string]: `${-((i * 53) % 17) / 10}s` }}
                  >
                    <span className="titleGlyph">{ch}</span>
                  </button>
                );
              })}
            </span>
          ))}
        </div>

        <div className="titleGround" ref={groundRef} aria-hidden="true" />

        <p className={`titleHint${hintGone ? ' isGone' : ''}`}>Click each letter three times.</p>
      </div>

      <button type="button" className="titleSkip" onClick={finish}>Skip intro →</button>
    </div>
  );
}
