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
 * Visiting /?flat shows that version on purpose.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MountainScene, TrieJson } from './MountainScene';
import data from './trie-data.json';

type Stop = { kind: 'trailhead' | 'node' | 'summit'; t: number; x: number; z: number; section?: (typeof data.sections)[number] };

// Share of a screen height left at the bottom of the track after the summit, so
// the scene is still pinned when the last stop is reached.
const TAIL = 0.15;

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

// Phones get half-size terrain files and a lighter scene.
const isPhone = () => window.matchMedia('(max-width: 700px), (pointer: coarse)').matches;
// Little memory or few cores: also drop to a plain pixel ratio.
function isLowEnd() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) || (navigator.hardwareConcurrency || 8) <= 4;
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
  const dotRef = useRef<SVGGElement>(null);
  const sceneRef = useRef<MountainScene | null>(null);
  const trieRef = useRef<TrieJson | null>(null);
  const [trieData, setTrieData] = useState<TrieJson | null>(null);
  const [mode, setMode] = useState<'loading' | '3d' | 'static'>('loading');
  const [stops, setStops] = useState<Stop[]>([]);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const [itemId, setItemId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false); // phones: tuck the card away to see the mountain
  // Set below once stops exist: a click on a section sign jumps to that stop.
  const pickNodeRef = useRef<(sectionId: string) => void>(() => {});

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
    const flat = new URLSearchParams(window.location.search).has('flat');
    if (reduced || flat || !webglAvailable()) {
      // Deferred a tick so the effect itself doesn't set state synchronously.
      Promise.resolve().then(() => setMode('static'));
      return;
    }
    let disposed = false;
    (async () => {
      try {
        const mobile = isPhone();
        const files = mobile
          ? { height: '/climb/height-512.png', light: '/climb/light-512.png', trails: '/climb/trails-1024.png', gridN: 512, trailSize: 1024 }
          : { height: '/climb/height.png', light: '/climb/light.png', trails: '/climb/trails.png', gridN: 1024, trailSize: 2048 };
        const [{ MountainScene: Scene }, THREE, trie, heightPx, trailPx] = await Promise.all([
          import('./MountainScene'),
          import('three'),
          fetch('/climb/trie.json').then((r) => r.json() as Promise<TrieJson>),
          loadPixels(files.height),
          loadPixels(files.trails),
        ]);
        if (disposed || !canvasRef.current) return;
        const { MPU, EX } = trie.meta;
        const N = files.gridN;
        const height = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) height[i] = ((heightPx[i * 4] * 256 + heightPx[i * 4 + 1]) / 10 / MPU) * EX;
        const loader = new THREE.TextureLoader();
        const [lightTex, trailTex] = await Promise.all([loader.loadAsync(files.light), loader.loadAsync(files.trails)]);
        // The baked maps store north at the top, so don't let three.js flip them.
        for (const tex of [lightTex, trailTex]) { tex.flipY = false; tex.needsUpdate = true; }
        const labels = {
          sections: Object.fromEntries(data.sections.map((s) => [s.id, s.name])),
          items: Object.fromEntries(data.sections.flatMap((s) => s.items.map((it) => [it.id, it.title.split(' — ')[0]]))),
        };
        sceneRef.current = new Scene(
          canvasRef.current,
          { trie, height, gridN: files.gridN, trailSize: files.trailSize, trailPixels: trailPx, lightTex, trailTex, labels },
          { mobile, lowEnd: isLowEnd(), onPick: (id) => choose(id), onPickNode: (id) => pickNodeRef.current(id) },
        );
        trieRef.current = trie;
        setTrieData(trie);
        const nodeStops: Stop[] = trie.nodes.map((n) => ({ kind: 'node', t: n.t, x: n.x, z: n.z, section: data.sections.find((s) => s.id === n.section) }));
        const [hx, hz] = trie.trunk[0];
        setStops([{ kind: 'trailhead', t: 0, x: hx, z: hz }, ...nodeStops, { kind: 'summit', t: 1, x: trie.summit.x, z: trie.summit.z }]);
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
    // No snapping: the camera follows the scroll position wherever it stops, and
    // the card shows whichever stop is nearest.
    const progress = () => {
      const el = trackRef.current!;
      const r = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight * (1 + TAIL))));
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
      if (dotRef.current) dotRef.current.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.z.toFixed(2)})`);
    }, 150);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearInterval(tick);
    };
  }, [mode, stops, choose]);

  const goTo = useCallback((k: number) => {
    const el = trackRef.current;
    if (!el || !stops.length) return;
    const K = stops.length, kk = Math.max(0, Math.min(K - 1, k));
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (kk / (K - 1)) * (el.offsetHeight - window.innerHeight * (1 + TAIL)), behavior: 'smooth' });
  }, [stops.length]);

  // The inset map shows just the trail, not the whole 20 km square.
  const mapView = useMemo(() => {
    const trie = trieData;
    if (!trie || !stops.length) return null;
    const xs = [...trie.trunk.map((q) => q[0]), ...trie.branches.flatMap((b) => b.pts.map((q) => q[0]))];
    const zs = [...trie.trunk.map((q) => q[1]), ...trie.branches.flatMap((b) => b.pts.map((q) => q[1]))];
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    // Square, with room so nothing sits under the round edge.
    const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) * 1.3;
    const W = trie.meta.W;
    const line = (pts: number[][]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join('');
    return { box: `${cx - size / 2} ${cz - size / 2} ${size} ${size}`, size, W, trunk: line(trie.trunk), branches: trie.branches.map((b) => line(b.pts)) };
  }, [trieData, stops]);

  // A click anywhere on the inset map goes to the nearest stop.
  const onMapClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return;
    const w = pt.matrixTransform(m.inverse());
    let best = 0, bestD = Infinity;
    stops.forEach((st, k) => { const d = Math.hypot(st.x - w.x, st.z - w.y); if (d < bestD) { bestD = d; best = k; } });
    choose(null);
    goTo(best);
  }, [stops, goTo, choose]);

  useEffect(() => {
    pickNodeRef.current = (sectionId: string) => {
      // The trailhead and summit signs go to the first and last stops.
      const k = sectionId === 'trailhead' ? 0 : sectionId === 'summit' ? stops.length - 1 : stops.findIndex((st) => st.section?.id === sectionId);
      if (k >= 0) { choose(null); goTo(k); }
    };
  }, [stops, goTo, choose]);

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
    <div className="climbTrack" ref={trackRef} style={{ height: `${Math.max(2, stops.length) * 85 + TAIL * 100}vh` }}>
      <div className="climbStage">
        <canvas ref={canvasRef} className="climbCanvas" aria-hidden="true" />
        {mode === 'loading' && <p className="climbLoading"><span>Raising the mountain…</span></p>}

        {mode === '3d' && <div className="climbHud">
          <span className="climbAlt" ref={altRef}>—</span>
          {mapView && <nav className="climbMap" aria-label="Trail map: jump to a stop">
            <svg viewBox={mapView.box} onClick={onMapClick} role="presentation">
              <image href="/climb/map.png" x={-mapView.W / 2} y={-mapView.W / 2} width={mapView.W} height={mapView.W} preserveAspectRatio="none" />
              {mapView.branches.map((d, i) => <path key={i} className="climbMapBranch" d={d} />)}
              <path className="climbMapTrunk" d={mapView.trunk} />
              {stops.map((st, k) => (
                <a
                  key={k}
                  className={`climbMapStop${k === index ? ' isHere' : ''}`}
                  href="#"
                  role="button"
                  aria-label={`Stop ${k + 1} of ${stops.length}: ${st.kind === 'trailhead' ? 'Trailhead' : st.kind === 'summit' ? 'Summit' : st.section?.name}`}
                  aria-current={k === index ? 'step' : undefined}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); choose(null); goTo(k); }}
                >
                  <circle cx={st.x} cy={st.z} r={mapView.size * 0.035} />
                </a>
              ))}
              <g ref={dotRef}>
                <circle className="climbMapHalo" r={mapView.size * 0.05} />
                <circle className="climbMapDot" r={mapView.size * 0.028} />
              </g>
            </svg>
          </nav>}
          {mapView && <p className="climbMapHint">Click the map to jump</p>}
        </div>}

        {stop && (
          <section className={`climbCard${collapsed ? ' isCollapsed' : ''}`} aria-live="polite">
            <button type="button" className="climbCollapse" onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed} aria-label={collapsed ? 'Show details' : 'Hide details'}>
              {collapsed ? '▴' : '▾'}
            </button>
            {chosen ? (
              <>
                <p className="climbKicker">{chosen.section.name}</p>
                <h2>{chosen.item.title}</h2>
                {'finished' in chosen.item && chosen.item.finished && <p className="statusTag isFinished">✓ Finished</p>}
                <p>{chosen.item.line}</p>
                <div className="climbActions">
                  {chosen.item.href && <a className="climbButton" href={chosen.item.href} target={chosen.item.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">Read more</a>}
                  <button type="button" className="climbButton climbGhost" onClick={() => choose(null)}>Back to the trail</button>
                </div>
              </>
            ) : stop.kind === 'trailhead' ? (
              <>
                <p className="climbKicker">Stop 1 of {stops.length} · Trailhead</p>
                <h2>Stefan Cutler</h2>
                <p>Engineering student at Olin College. This is my résumé laid out as a climb: one trail up the mountain, a stop for each part of it, and a path off to each thing I&apos;ve done. Scroll to climb, click any sign on the mountain, or click the map to jump to a stop.</p>
              </>
            ) : stop.kind === 'summit' ? (
              <>
                <p className="climbKicker">Stop {stops.length} of {stops.length} · Summit · 14,410 ft</p>
                <h2>{data.summit.title}</h2>
                <p className="climbRole">{data.summit.role}</p>
                {data.summit.lines.map((l) => <p key={l}>{l}</p>)}
              </>
            ) : (
              <>
                <p className="climbKicker">Stop {index + 1} of {stops.length}</p>
                <h2>{stop.section?.name}</h2>
                <ul className="climbItems">
                  {stop.section?.items.map((it) => (
                    <li key={it.id}><button type="button" onClick={() => choose(it.id)}>{it.title}{'finished' in it && it.finished && <span className="done">✓ Finished</span>}</button></li>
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
