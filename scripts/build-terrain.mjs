// Builds everything the home-page mountain needs, once, so the site never
// calls a map service at run time. Run with `npm run terrain`.
//
//  1. Downloads real elevation for Mount Rainier (AWS Open Data "Terrain
//     Tiles", terrarium encoding, zoom 13 ≈ 13 m per pixel) and stitches a
//     1024 × 1024 height grid covering about 16.7 km round the summit.
//  2. Lays out the résumé trie on that terrain: one trunk trail from the
//     south side to the summit, a node per section, and a branch per item
//     that follows the contour like a real traverse trail.
//  3. Bakes a light map (sun shadow + ambient occlusion), a trail mask and a
//     shaded overview map used for the inset and the no-WebGL fallback.
//
// Outputs go to public/climb/ and are committed.

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const OUT = new URL('../public/climb/', import.meta.url);
const DATA = JSON.parse(readFileSync(new URL('../app/climb/trie-data.json', import.meta.url), 'utf8'));
mkdirSync(OUT, { recursive: true });

// ---------- 1. Elevation ----------
const Z = 13;
const CX = 339269; // Columbia Crest, in zoom-13 pixel coordinates
const CY = 738944;
const HALF = 640; // source pixels each side of the centre
const N = 1024; // output grid
const W = 200; // world units across the grid
const LAT = 46.853;
const METRES_PER_PX = (156543.03392 / 2 ** Z) * Math.cos((LAT * Math.PI) / 180);
const EXTENT_M = HALF * 2 * METRES_PER_PX;
const MPU = EXTENT_M / W; // metres per world unit
const EX = 1.25; // gentle vertical exaggeration so the relief reads on screen

const tiles = new Map();
async function tile(tx, ty) {
  const key = `${tx}/${ty}`;
  if (!tiles.has(key)) {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${tx}/${ty}.png`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    tiles.set(key, PNG.sync.read(Buffer.from(await res.arrayBuffer())));
  }
  return tiles.get(key);
}
for (let ty = Math.floor((CY - HALF) / 256); ty <= Math.floor((CY + HALF) / 256); ty++) {
  for (let tx = Math.floor((CX - HALF) / 256); tx <= Math.floor((CX + HALF) / 256); tx++) await tile(tx, ty);
}
function srcElev(px, py) {
  const t = tiles.get(`${Math.floor(px / 256)}/${Math.floor(py / 256)}`);
  const k = ((py % 256) * 256 + (px % 256)) * 4;
  return t.data[k] * 256 + t.data[k + 1] + t.data[k + 2] / 256 - 32768;
}
function srcBilinear(x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const a = srcElev(x0, y0), b = srcElev(x0 + 1, y0), c = srcElev(x0, y0 + 1), d = srcElev(x0 + 1, y0 + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const metres = new Float32Array(N * N);
for (let j = 0; j < N; j++) {
  for (let i = 0; i < N; i++) {
    metres[j * N + i] = srcBilinear(CX - HALF + (i / (N - 1)) * HALF * 2, CY - HALF + (j / (N - 1)) * HALF * 2);
  }
}
let LO = Infinity, HI = -Infinity;
for (const m of metres) { if (m < LO) LO = m; if (m > HI) HI = m; }
const units = metres.map((m) => ((m - LO) / MPU) * EX);
console.log(`elevation ${Math.round(LO)}–${Math.round(HI)} m over ${(EXTENT_M / 1000).toFixed(1)} km`);

function writePng(name, size, fill) {
  const png = new PNG({ width: size, height: size, colorType: 2 });
  for (let i = 0; i < size * size; i++) {
    const [r, g, b] = fill(i);
    png.data[i * 4] = r; png.data[i * 4 + 1] = g; png.data[i * 4 + 2] = b; png.data[i * 4 + 3] = 255;
  }
  writeFileSync(new URL(name, OUT), PNG.sync.write(png, { colorType: 2 }));
}
// Height in decimetres above the lowest point, split over red (high byte) and green (low byte).
writePng('height.png', N, (i) => { const v = Math.round((metres[i] - LO) * 10); return [v >> 8, v & 255, 0]; });

// ---------- helpers on the world-unit grid ----------
const toGrid = (v) => ((v / W) + 0.5) * (N - 1);
function hAt(x, z) {
  const gx = Math.min(N - 1.001, Math.max(0, toGrid(x))), gz = Math.min(N - 1.001, Math.max(0, toGrid(z)));
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
  const a = units[j * N + i], b = units[j * N + i + 1], c = units[(j + 1) * N + i], d = units[(j + 1) * N + i + 1];
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); f *= 2.07; a *= 0.5; } return s; }

let best = -1, summit = [0, 0];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (units[j * N + i] > best) { best = units[j * N + i]; summit = [(i / (N - 1) - 0.5) * W, (j / (N - 1) - 0.5) * W]; }

// ---------- 2. The trie ----------
// Trunk: a straight line from the south side (near Paradise) to the summit,
// with a little wobble, breaking into switchbacks wherever it gets too steep.
const start = [summit[0] + 20, summit[1] + 82];
let dir = [summit[0] - start[0], summit[1] - start[1]];
const L = Math.hypot(dir[0], dir[1]);
dir = [dir[0] / L, dir[1] / L];
const perp = [-dir[1], dir[0]];
const trunk = [];
let phase = 0;
const SAMPLES = 900;
for (let s = 0; s <= SAMPLES; s++) {
  const t = s / SAMPLES, d = t * L;
  const bx = start[0] + dir[0] * d, bz = start[1] + dir[1] * d;
  const slope = Math.abs(hAt(bx + dir[0] * 1.2, bz + dir[1] * 1.2) - hAt(bx - dir[0] * 1.2, bz - dir[1] * 1.2)) / 2.4;
  const amp = Math.max(0, Math.min(2, (slope - 0.62) * 5)) * (t < 0.985 ? 1 : 0);
  phase += (L / SAMPLES) * (0.9 + amp * 0.1);
  const off = (fbm(t * 7, 3.3) - 0.5) * 3 * (1 - t) + amp * Math.sin(phase * 1.1);
  trunk.push([bx + perp[0] * off, bz + perp[1] * off]);
}
const at = (t) => trunk[Math.min(trunk.length - 1, Math.round(t * (trunk.length - 1)))];

// Nodes at evenly spaced points up the trunk. Each node owns an oval patch
// of hillside, wide across the slope and shallow up and down it, and its
// items are scattered inside that patch at random (seeded, so the layout is
// the same on every build): never too close to each other, to the node's own
// sign, or to the trunk trail. Each sits at the end of a short spur that
// bows a different way. The patches are shallow enough that neighbouring
// nodes' patches never meet.
const NODE_T = DATA.sections.map((_, i) => 0.1 + (i * 0.72) / Math.max(1, DATA.sections.length - 1));
const ALONG = 3.6; // half-depth of a patch, up and down the slope
const TRUNK_CLEAR = 1.9; // keep signs this far either side of the trunk
const MIN_GAP = 2.7; // between any two signs in a patch
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const nodes = [];
const branches = [];
DATA.sections.forEach((section, si) => {
  const np = at(NODE_T[si]);
  const n = section.items.length;
  const across = 4.6 + n * 1.0; // half-width of the patch across the slope
  // Try seeds in turn until one scatters every sign with no three in a line.
  let rand, spots;
  for (let attempt = 0; ; attempt++) {
    if (attempt > 3000) throw new Error(`could not scatter the ${section.id} signs`);
    rand = rng(1009 * (si + 1) + n + attempt * 7919);
    spots = []; // [acrossOffset, alongOffset]
    let forced = false;
  section.items.forEach((_, k) => {
    const preferSide = k % 2 ? 1 : -1; // keep the two sides roughly balanced
    let gap = MIN_GAP;
    for (let tries = 0; ; tries++) {
      if (tries > 0 && tries % 400 === 0) gap *= 0.92; // relax only if the patch is truly full
      const ang = rand() * Math.PI * 2, r = Math.sqrt(0.18 + 0.82 * rand());
      let u = Math.cos(ang) * r * across, v = Math.sin(ang) * r * ALONG;
      if (tries < 200) u = Math.abs(u) * preferSide;
      if (Math.abs(u) < TRUNK_CLEAR) continue;
      if (Math.hypot(u, v) < 2.5) continue; // clear of the node's own sign
      if (spots.some(([su, sv]) => Math.hypot(su - u, sv - v) < gap)) continue;
      // Refuse a spot that would line up with any two signs already placed.
      let lined = false;
      for (let i = 0; i < spots.length && !lined; i++) for (let j = i + 1; j < spots.length && !lined; j++) {
        const [au, av] = spots[i], [bu, bv] = spots[j];
        const area2 = Math.abs((bu - au) * (v - av) - (bv - av) * (u - au));
        const longest = Math.max(Math.hypot(bu - au, bv - av), Math.hypot(u - au, v - av), Math.hypot(u - bu, v - bv));
        if (area2 / longest < 1.1) lined = true;
      }
      if (lined && tries < 3000) continue;
      if (lined || gap < 2.5) forced = true; // no good: try the next seed
      spots.push([u, v]);
      break;
    }
  });
    if (!forced) break;
  }
  const spread = Math.max(...spots.map(([u]) => Math.abs(u))) + 1.2;
  nodes.push({ section: section.id, t: NODE_T[si], x: np[0], z: np[1], y: hAt(np[0], np[1]), spread, count: n, across, along: ALONG });
  section.items.forEach((item, k) => {
    const [u, v] = spots[k];
    const end = [np[0] + perp[0] * u + dir[0] * v, np[1] + perp[1] * u + dir[1] * v];
    // Each spur bows by its own amount, uphill or down, so no two look alike.
    const bow = (rand() - 0.5) * 2.4;
    const mid = [(np[0] + end[0]) / 2 + dir[0] * bow, (np[1] + end[1]) / 2 + dir[1] * bow];
    const pts = [];
    for (let q = 0; q <= 24; q++) {
      const w = q / 24, a1 = (1 - w) * (1 - w), b1 = 2 * (1 - w) * w, c1 = w * w;
      pts.push([a1 * np[0] + b1 * mid[0] + c1 * end[0], a1 * np[1] + b1 * mid[1] + c1 * end[1]]);
    }
    branches.push({ section: section.id, item: item.id, pts, end: { x: end[0], z: end[1], y: hAt(end[0], end[1]) } });
  });
});

// Check: neighbouring patches never meet, measured along the trunk.
for (let i = 1; i < nodes.length; i++) {
  const apart = Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].z - nodes[i - 1].z);
  if (apart < ALONG * 2 + 1.5) throw new Error(`patches for ${nodes[i - 1].section} and ${nodes[i].section} would overlap (${apart.toFixed(1)} apart)`);
}
// Check: no three signs of a node line up (no row, no column, no diagonal).
for (const nd of nodes) {
  const pts = branches.filter((b) => b.section === nd.section).map((b) => [b.end.x, b.end.z]);
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
    const [a1, b1, c1] = [pts[i], pts[j], pts[k]];
    const area2 = Math.abs((b1[0] - a1[0]) * (c1[1] - a1[1]) - (b1[1] - a1[1]) * (c1[0] - a1[0]));
    const longest = Math.max(Math.hypot(b1[0] - a1[0], b1[1] - a1[1]), Math.hypot(c1[0] - a1[0], c1[1] - a1[1]), Math.hypot(c1[0] - b1[0], c1[1] - b1[1]));
    if (area2 / longest < 0.9) throw new Error(`three ${nd.section} signs nearly line up`);
  }
}
// Check: every sign belongs to its own node's patch and no two signs crowd each other.
for (const b of branches) {
  const own = nodes.find((nd) => nd.section === b.section);
  const nearest = nodes.reduce((best, nd) => (Math.hypot(nd.x - b.end.x, nd.z - b.end.z) < Math.hypot(best.x - b.end.x, best.z - b.end.z) ? nd : best));
  if (nearest !== own) throw new Error(`sign ${b.item} sits nearer ${nearest.section} than its own node ${own.section}`);
}
for (let i = 0; i < branches.length; i++) for (let j = i + 1; j < branches.length; j++) {
  const d = Math.hypot(branches[i].end.x - branches[j].end.x, branches[i].end.z - branches[j].end.z);
  if (d < 2.4) throw new Error(`signs ${branches[i].item} and ${branches[j].item} are only ${d.toFixed(2)} apart`);
}

// ---------- 3a. Light map: sun shadow (red) and ambient occlusion (green) ----------
const SUN = (() => { const v = [-0.55, 0.52, 0.66]; const l = Math.hypot(...v); return v.map((c) => c / l); })();
const cell = W / (N - 1);
writePng('light.png', N, (idx) => {
  const i = idx % N, j = Math.floor(idx / N);
  const x = (i / (N - 1) - 0.5) * W, z = (j / (N - 1) - 0.5) * W, y = units[idx] + 0.05;
  let lit = 1;
  for (let d = 0.4; d < 70; d *= 1.06) {
    const sx = x + SUN[0] * d, sz = z + SUN[2] * d;
    if (Math.abs(sx) > W / 2 || Math.abs(sz) > W / 2) break;
    const diff = y + SUN[1] * d - hAt(sx, sz);
    if (diff < 0) { lit = 0; break; }
    lit = Math.min(lit, 0.3 + diff * 0.5);
  }
  let acc = 0, n = 0;
  for (const r of [4, 12, 28]) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, ii = Math.round(i + Math.cos(a) * r), jj = Math.round(j + Math.sin(a) * r);
      if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
      acc += Math.max(0, units[jj * N + ii] - units[idx]) / (r * cell);
      n++;
    }
  }
  const ao = Math.max(0.4, 1 - (acc / (n || 1)) * 0.9);
  return [Math.round(Math.max(0, Math.min(1, lit)) * 255), Math.round(ao * 255), 0];
});

// ---------- 3b. Trail mask: soft-edged strokes with slight width jitter ----------
const TM = 2048, tmask = new Float32Array(TM * TM), PXU = TM / W;
function stamp(px, pz, r) {
  const x0 = Math.floor(px - r - 2), x1 = Math.ceil(px + r + 2), z0 = Math.floor(pz - r - 2), z1 = Math.ceil(pz + r + 2);
  for (let zz = Math.max(0, z0); zz <= Math.min(TM - 1, z1); zz++) {
    for (let xx = Math.max(0, x0); xx <= Math.min(TM - 1, x1); xx++) {
      const d = Math.hypot(xx - px, zz - pz);
      const v = d < r ? 1 : Math.max(0, 1 - (d - r) / 1.8);
      if (v > tmask[zz * TM + xx]) tmask[zz * TM + xx] = v;
    }
  }
}
function strokeLine(pts, width, seed, strength) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.08));
    for (let s = 0; s < steps; s++) {
      const f = s / steps, x = ax + (bx - ax) * f, z = az + (bz - az) * f;
      const jitter = 1 + (vnoise(i * 0.3 + f, seed) - 0.5) * 0.5;
      stamp(((x / W) + 0.5) * TM, ((z / W) + 0.5) * TM, (width / 2) * PXU * jitter * strength);
    }
  }
}
strokeLine(trunk, 1.05, 1, 1);
branches.forEach((b, i) => strokeLine(b.pts, 0.6, i * 3.7 + 5, 1));
writePng('trails.png', TM, (i) => { const v = Math.round(tmask[i] * 255); return [v, v, v]; });

// ---------- 3b'. Half-size copies for phones: about 2 MB less to download ----------
// Height: average each 2 × 2 block of metres. Light and trails: average each block too.
const HALF_N = N / 2;
writePng('height-512.png', HALF_N, (i) => {
  const x = (i % HALF_N) * 2, z = Math.floor(i / HALF_N) * 2;
  const m = (metres[z * N + x] + metres[z * N + x + 1] + metres[(z + 1) * N + x] + metres[(z + 1) * N + x + 1]) / 4;
  const v = Math.round((m - LO) * 10);
  return [v >> 8, v & 255, 0];
});
const lightFull = PNG.sync.read(readFileSync(new URL('light.png', OUT))).data;
writePng('light-512.png', HALF_N, (i) => {
  const x = (i % HALF_N) * 2, z = Math.floor(i / HALF_N) * 2;
  const px = [z * N + x, z * N + x + 1, (z + 1) * N + x, (z + 1) * N + x + 1];
  return [0, 1].map((c) => Math.round(px.reduce((s2, q) => s2 + lightFull[q * 4 + c], 0) / 4)).concat(0);
});
const HALF_TM = TM / 2;
writePng('trails-1024.png', HALF_TM, (i) => {
  const x = (i % HALF_TM) * 2, z = Math.floor(i / HALF_TM) * 2;
  const v = Math.round(Math.max(tmask[z * TM + x], tmask[z * TM + x + 1], tmask[(z + 1) * TM + x], tmask[(z + 1) * TM + x + 1]) * 255);
  return [v, v, v];
});

// ---------- 3c. Overview map for the inset and the fallback ----------
const MS = 512;
const light = (() => { const png = PNG.sync.read(readFileSync(new URL('light.png', OUT))); return png.data; })();
writePng('map.png', MS, (idx) => {
  const i = idx % MS, j = Math.floor(idx / MS);
  const gi = Math.round((i / (MS - 1)) * (N - 1)), gj = Math.round((j / (MS - 1)) * (N - 1)), g = gj * N + gi;
  const h = units[g], hn = h / best;
  const gx = (units[gj * N + Math.min(N - 1, gi + 1)] - units[gj * N + Math.max(0, gi - 1)]) / (2 * cell);
  const gz = (units[Math.min(N - 1, gj + 1) * N + gi] - units[Math.max(0, gj - 1) * N + gi]) / (2 * cell);
  const nl = Math.hypot(gx, 1, gz), shade = Math.max(0, (-gx * SUN[0] + SUN[1] - gz * SUN[2]) / nl);
  const lit = (light[g * 4] / 255) * 0.5 + 0.5, ao = light[g * 4 + 1] / 255;
  let c = hn < 0.3 ? [52, 74, 46] : hn < 0.42 ? [96, 102, 62] : hn < 0.5 ? [112, 104, 96] : [236, 240, 246];
  if (hn > 0.42 && hn < 0.5 && Math.hypot(gx, gz) < 0.5) c = [214, 220, 228];
  const k = (0.45 + shade * 0.75) * lit * ao;
  let rgb = c.map((v) => Math.min(255, v * k));
  const tv = tmask[Math.round((j / (MS - 1)) * (TM - 1)) * TM + Math.round((i / (MS - 1)) * (TM - 1))];
  if (tv > 0.3) rgb = rgb.map((v, ci) => v * (1 - tv) + [150, 52, 30][ci] * tv);
  return rgb.map(Math.round);
});

// ---------- trie.json ----------
const r2 = (v) => Math.round(v * 100) / 100;
const thin = (pts, every) => pts.filter((_, i) => i % every === 0 || i === pts.length - 1).map(([x, z]) => [r2(x), r2(z)]);
writeFileSync(new URL('trie.json', OUT), JSON.stringify({
  meta: { W, N, LO: Math.round(LO), HI: Math.round(HI), MPU: r2(MPU), EX, sun: SUN.map(r2), trailMask: TM },
  summit: { x: r2(summit[0]), z: r2(summit[1]), y: r2(best) },
  trunk: thin(trunk, 3),
  nodes: nodes.map((n) => ({ ...n, x: r2(n.x), z: r2(n.z), y: r2(n.y), t: r2(n.t), spread: r2(n.spread) })),
  branches: branches.map((b) => ({ section: b.section, item: b.item, pts: thin(b.pts, 2), end: { x: r2(b.end.x), z: r2(b.end.z), y: r2(b.end.y) } })),
}));
console.log(`trie: ${nodes.length} nodes, ${branches.length} branches, trunk ${trunk.length} points`);
