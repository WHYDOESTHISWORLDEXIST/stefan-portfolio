'use client';

/*
 * The climb. A tall scroll track with the 3D mountain pinned behind it:
 * scrolling walks the camera up the trunk trail and settles at each stop
 * (trailhead, a node per résumé section, the summit). At a node the card
 * lists that section's items; choosing one, or clicking its signpost in the
 * scene, flies out along the branch to it.
 *
 * Without WebGL, or with reduced motion turned on, none of this runs and the
 * page shows the overview map and the nested list (rendered by the page).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MountainScene, TrieJson } from './MountainScene';
import data from './trie-data.json';

type Stop = { kind: 'trailhead' | 'node' | 'summit'; t: number; section?: (typeof data.sections)[number] };

async function loadPixels(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, c.width, c.height).data;
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function ClimbOverlay() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<MountainScene | null>(null);
  const trieRef = useRef<TrieJson | null>(null);
  const [mode, setMode] = useState<'loading' | '3d' | 'static'>('loading');
  const [stops, setStops] = useState<Stop[]>([]);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const [itemId, setItemId] = useState<string | null>(null);

  const items = useMemo(() => {
    const map = new Map<string, { item: (typeof data.sections)[number]['items'][number]; section: (typeof data.sections)[number] }>();
    data.sections.forEach((section) => section.items.forEach((item) => map.set(item.id, { item, section })));
    return map;
  }, []);

  const choose = useCallback((id: string | null) => {
    setItemId(id);
    sceneRef.current?.focusItem(id);
  }, []);

  // Load the baked assets and start the scene.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !webglAvailable()) {
      // Deferred a tick so the effect itself doesn't set state synchronously.
      Promise.resolve().then(() => setMode('static'));
      return;
    }
    let disposed = false;
    (async () => {
      try {
        const [{ MountainScene: Scene }, THREE, trie, heightPx, trailPx] = await Promise.all([
          import('./MountainScene'),
          import('three'),
          fetch('/climb/trie.json').then((r) => r.json() as Promise<TrieJson>),
          loadPixels('/climb/height.png'),
          loadPixels('/climb/trails.png'),
        ]);
        if (disposed || !canvasRef.current) return;
        const { N, MPU, EX } = trie.meta;
        const height = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) height[i] = ((heightPx[i * 4] * 256 + heightPx[i * 4 + 1]) / 10 / MPU) * EX;
        const loader = new THREE.TextureLoader();
        const [lightTex, trailTex] = await Promise.all([loader.loadAsync('/climb/light.png'), loader.loadAsync('/climb/trails.png')]);
        // The baked maps store north at the top, so don't let three.js flip them.
        for (const tex of [lightTex, trailTex]) { tex.flipY = false; tex.needsUpdate = true; }
        const labels = {
          sections: Object.fromEntries(data.sections.map((s) => [s.id, s.name])),
          items: Object.fromEntries(data.sections.flatMap((s) => s.items.map((it) => [it.id, it.title.split(' — ')[0]]))),
        };
        const mobile = window.matchMedia('(max-width: 700px)').matches;
        sceneRef.current = new Scene(canvasRef.current, { trie, height, trailPixels: trailPx, lightTex, trailTex, labels }, { mobile, onPick: (id) => choose(id) });
        trieRef.current = trie;
        const nodeStops: Stop[] = trie.nodes.map((n) => ({ kind: 'node', t: n.t, section: data.sections.find((s) => s.id === n.section) }));
        setStops([{ kind: 'trailhead', t: 0 }, ...nodeStops, { kind: 'summit', t: 1 }]);
        document.documentElement.classList.add('climb-3d');
        setMode('3d');
      } catch {
        if (!disposed) setMode('static');
      }
    })();
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      document.documentElement.classList.remove('climb-3d');
    };
  }, [choose]);

  // Scroll position → place on the mountain. Every stop gets the same scroll distance.
  useEffect(() => {
    if (mode !== '3d' || stops.length < 2) return;
    const K = stops.length;
    let idle = 0;
    const progress = () => {
      const el = trackRef.current!;
      const r = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight)));
    };
    const onScroll = () => {
      const f = progress() * (K - 1);
      const k = Math.min(K - 2, Math.floor(f));
      const t = stops[k].t + (stops[k + 1].t - stops[k].t) * (f - k);
      sceneRef.current?.setGoal(t);
      const nearest = Math.round(f);
      if (nearest !== indexRef.current) {
        indexRef.current = nearest;
        setIndex(nearest);
        choose(null);
      }
      // Settle on the nearest stop once scrolling pauses.
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const el = trackRef.current;
        if (!el || Math.abs(f - nearest) < 0.02 || progress() >= 1) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + (nearest / (K - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
      }, 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const onResize = () => sceneRef.current?.resize();
    window.addEventListener('resize', onResize);
    // Altitude and inset map, refreshed a few times a second without re-rendering.
    const tick = window.setInterval(() => {
      const s = sceneRef.current, trie = trieRef.current;
      if (!s || !trie) return;
      const p = s.position();
      if (altRef.current) altRef.current.textContent = `${p.feet.toLocaleString()} ft`;
      if (dotRef.current) { dotRef.current.style.left = `${(p.x / trie.meta.W + 0.5) * 100}%`; dotRef.current.style.top = `${(p.z / trie.meta.W + 0.5) * 100}%`; }
    }, 150);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearInterval(tick);
      window.clearTimeout(idle);
    };
  }, [mode, stops, choose]);

  const goTo = useCallback((k: number) => {
    const el = trackRef.current;
    if (!el || !stops.length) return;
    const K = stops.length, kk = Math.max(0, Math.min(K - 1, k));
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (kk / (K - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  }, [stops.length]);

  // Arrow and page keys step between stops while the climb is on screen.
  useEffect(() => {
    if (mode !== '3d') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const r = trackRef.current?.getBoundingClientRect();
      if (!r || r.bottom < window.innerHeight * 0.5 || r.top > 0) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(index + 1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(index - 1); }
      if (e.key === 'Escape') choose(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, index, goTo, choose]);

  if (mode === 'static') return null;

  const stop = stops[index];
  const chosen = itemId ? items.get(itemId) : null;

  return (
    <div className="climbTrack" ref={trackRef} style={{ height: `${Math.max(2, stops.length) * 85 + 15}vh` }}>
      <div className="climbStage">
        <canvas ref={canvasRef} className="climbCanvas" aria-hidden="true" />
        {mode === 'loading' && <p className="climbLoading">Raising the mountain…</p>}

        {mode === '3d' && <div className="climbHud">
          <span className="climbAlt" ref={altRef}>—</span>
          <div className="climbMap" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/climb/map.png" alt="" width={140} height={140} />
            <span className="climbDot" ref={dotRef} />
          </div>
        </div>}

        {stop && (
          <section className="climbCard" aria-live="polite">
            {chosen ? (
              <>
                <p className="climbKicker">{chosen.section.name}</p>
                <h2>{chosen.item.title}</h2>
                <p>{chosen.item.line}</p>
                <div className="climbActions">
                  {chosen.item.href && <a className="climbButton" href={chosen.item.href} target={chosen.item.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">Read more</a>}
                  <button type="button" className="climbButton climbGhost" onClick={() => choose(null)}>Back to the trail</button>
                </div>
              </>
            ) : stop.kind === 'trailhead' ? (
              <>
                <p className="climbKicker">Trailhead · Mount Rainier, south side</p>
                <h2>Stefan Cutler</h2>
                <p>Engineering student at Olin College. This is my résumé laid out as a climb: one trail up the mountain, a stop for each part of it, and a path off to each thing I&apos;ve done. Scroll to climb.</p>
              </>
            ) : stop.kind === 'summit' ? (
              <>
                <p className="climbKicker">Summit · 14,410 ft</p>
                <h2>{data.summit.title}</h2>
                <p className="climbRole">{data.summit.role}</p>
                {data.summit.lines.map((l) => <p key={l}>{l}</p>)}
              </>
            ) : (
              <>
                <p className="climbKicker">Stop {index} of {stops.length - 2}</p>
                <h2>{stop.section?.name}</h2>
                <ul className="climbItems">
                  {stop.section?.items.map((it) => (
                    <li key={it.id}><button type="button" onClick={() => choose(it.id)}>{it.title}</button></li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        {mode === '3d' && <nav className="climbSteps" aria-label="Move along the trail">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Down the mountain">↓</button>
          <span>{index + 1} / {stops.length || 1}</span>
          <button type="button" onClick={() => goTo(index + 1)} disabled={index >= stops.length - 1} aria-label="Up the mountain">↑</button>
        </nav>}
      </div>
    </div>
  );
}
