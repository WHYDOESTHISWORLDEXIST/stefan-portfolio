/*
 * The 3D mountain. A plain class (no React) that owns the three.js scene:
 * real Rainier terrain from the baked height map, ground coloured per pixel
 * by height and slope, baked sun shadow and occlusion, the résumé trie
 * painted into the ground as worn trail, a forest, signposts, a cloud collar
 * and a physical sky. The overlay drives it with setGoal() and focusItem().
 */

import * as THREE from 'three';

export type TriePoint = [number, number];
export type TrieJson = {
  meta: { W: number; N: number; LO: number; HI: number; MPU: number; EX: number; sun: [number, number, number]; trailMask: number };
  summit: { x: number; z: number; y: number };
  trunk: TriePoint[];
  nodes: { section: string; t: number; x: number; z: number; y: number; spread: number; count: number }[];
  branches: { section: string; item: string; pts: TriePoint[]; end: { x: number; z: number; y: number } }[];
};
export type Assets = {
  trie: TrieJson;
  height: Float32Array; // world-unit heights on a gridN × gridN grid
  gridN: number; // 1024 on desktop, 512 on phones
  trailSize: number; // side of the trail-mask image in pixels
  trailPixels: Uint8ClampedArray; // RGBA of trails.png, for keeping trees off the paths
  lightTex: THREE.Texture;
  trailTex: THREE.Texture;
  labels: { sections: Record<string, string>; items: Record<string, string> };
};
export type SceneOptions = { mobile: boolean; lowEnd: boolean; onPick: (itemId: string) => void; onPickNode: (sectionId: string) => void };

const NOISE_GLSL = `
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n1(p);p*=2.03;a*=.5;}return s;}`;

const GROUND_FRAG = `${NOISE_GLSL}
uniform sampler2D tr; uniform sampler2D lm; uniform vec3 sd; uniform vec3 fc; uniform vec3 cp; uniform float Wd; uniform float fd; uniform float hi;
varying vec3 vW; varying vec3 vN;
void main(){
  vec3 N=normalize(vN); float h=vW.y; float sl=1.-N.y; vec2 p=vW.xz; vec2 uv=p/Wd+.5;
  float a=fb(p*.06), b=fb(p*.55), c=fb(p*3.1), st=n1(vec2(p.x*.4,h*2.2));
  float tl=hi*.31+(a-.5)*9.; float sn=hi*.4+(a-.5)*10.;
  vec3 forest=mix(vec3(.035,.06,.03),vec3(.07,.1,.045),b);
  vec3 mead=mix(vec3(.14,.15,.06),vec3(.22,.2,.1),b);
  vec3 rk=mix(vec3(.12,.1,.09),vec3(.26,.23,.2),b*.6+st*.4); rk=mix(rk,vec3(.2,.11,.08),smoothstep(.55,.8,st)*.35);
  vec3 snw=vec3(.82,.86,.92);
  vec3 col=forest;
  col=mix(col,mead,smoothstep(tl-2.,tl+2.,h));
  col=mix(col,rk,smoothstep(tl+1.,tl+9.,h)*.85);
  col=mix(col,rk,smoothstep(.42,.62,sl+(c-.5)*.15));
  float sa=smoothstep(sn-2.5,sn+2.5,h+(b-.5)*4.)*(1.-smoothstep(.5,.78,sl+(c-.5)*.25));
  sa=max(sa,smoothstep(sn+14.,sn+20.,h)*(1.-smoothstep(.75,.95,sl)));
  col=mix(col,snw*(.92+.1*c),sa);
  float cre=smoothstep(.62,.7,n1(vec2(p.x*1.6,p.y*.25)+a*3.))*sa*smoothstep(.12,.3,sl); col*=1.-cre*.35;
  float t=texture2D(tr,uv).r;
  vec3 dirt=mix(vec3(.34,.27,.17),vec3(.46,.38,.26),c); vec3 boot=vec3(.52,.56,.64);
  float tw=smoothstep(.04,.42,t);
  col=mix(col,col*.55,smoothstep(.0,.12,t)*(1.-tw)*.6);
  col=mix(col,mix(dirt,boot,sa),tw*.96);
  vec2 L=texture2D(lm,uv).rg;
  float dif=max(dot(N,sd),0.)*L.r;
  vec3 l=col*(vec3(1.,.93,.82)*1.25*dif+vec3(.45,.56,.75)*.42*L.g*(.55+.45*N.y));
  vec3 V=normalize(cp-vW); l+=sa*L.r*pow(max(dot(reflect(-sd,N),V),0.),24.)*vec3(.25);
  float d=length(cp-vW); float f=1.-exp(-d*d*fd*fd);
  float e=smoothstep(.4,.5,max(abs(p.x),abs(p.y))/Wd);
  l=mix(l,fc,max(f,e));
  gl_FragColor=vec4(pow(l,vec3(1./2.2)),1.);
}`;

function hash(x: number, y: number) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); f *= 2.07; a *= 0.5; } return s; }

// A painted trail-sign face: wood grain with the name in cream lettering.
function signTexture(text: string, accent: boolean, W = 512) {
  const c = document.createElement('canvas');
  c.width = W; c.height = 160;
  const g = c.getContext('2d')!;
  g.fillStyle = accent ? '#5a3a21' : '#6e4c2c';
  g.fillRect(0, 0, W, 160);
  for (let y = 0; y < 160; y += 3) { // grain
    g.fillStyle = `rgba(0,0,0,${0.04 + 0.06 * Math.abs(Math.sin(y * 0.37 + text.length))})`;
    g.fillRect(0, y, W, 1);
  }
  g.fillStyle = '#f1e6c8';
  let size = 58;
  const font = (n: number) => `700 ${n}px Georgia, serif`;
  g.font = font(size);
  while (g.measureText(text).width > W - 42 && size > 22) { size -= 2; g.font = font(size); }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.45)';
  g.shadowBlur = 3;
  g.shadowOffsetY = 2;
  g.fillText(text, W / 2, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function cloudTexture(seed: number) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const im = g.createImageData(128, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
    const dx = (i - 64) / 64, dy = (j - 64) / 64, r = Math.sqrt(dx * dx + dy * dy * 1.3);
    const n = fbm(i * 0.05 + seed, j * 0.05 + seed * 2);
    const a = Math.max(0, Math.min(1, Math.max(0, 1 - r) * (n * 1.6 - 0.25) * 1.7));
    const k = (j * 128 + i) * 4, sh = 230 + 25 * (1 - dy) * 0.5;
    im.data[k] = sh; im.data[k + 1] = sh; im.data[k + 2] = Math.min(255, sh + 8); im.data[k + 3] = a * 255;
  }
  g.putImageData(im, 0, 0);
  return new THREE.CanvasTexture(c);
}

export class MountainScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.3, 1400);
  private ground: THREE.ShaderMaterial;
  private halo = new THREE.Group();
  private flagCloth: THREE.Mesh;
  // Every sign's board centre, for picking by where it appears on screen.
  private targets: { kind: 'item' | 'node'; id: string; at: THREE.Vector3 }[] = [];
  // The trailhead and summit boards, which grow so they can be read from far off.
  private bigSigns: { g: THREE.Group; at: THREE.Vector3; baseY: number; mid: number; summit: boolean }[] = [];
  private terrain!: THREE.Mesh;
  private signs: THREE.Group[] = []; // turned to face the camera every frame
  private raycaster = new THREE.Raycaster();
  private path: THREE.Vector3[] = [];
  private camPos: THREE.Vector3;
  private look: THREE.Vector3;
  private goal = 0;
  private cur = 0;
  private focus: THREE.Vector3 | null = null;
  private raf = 0;
  private idleFrames = 0;
  private lastCam = new THREE.Vector3();
  private lastLook = new THREE.Vector3();
  private clock = 0;
  private W: number;
  private N: number;
  private H: Float32Array;
  readonly summit: THREE.Vector3;

  constructor(private canvas: HTMLCanvasElement, private assets: Assets, private opts: SceneOptions) {
    const { trie } = assets;
    this.W = trie.meta.W; this.N = assets.gridN; this.H = assets.height;
    this.summit = new THREE.Vector3(trie.summit.x, trie.summit.y, trie.summit.z);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.mobile, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.lowEnd ? 1 : opts.mobile ? 1.25 : 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const fogColor = new THREE.Color(0xb9cfe0).convertSRGBToLinear();
    this.scene.fog = new THREE.FogExp2(fogColor, 0.0042);
    const sun = new THREE.Vector3(...trie.meta.sun).normalize();
    this.scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x334027, 1.6));
    const sunLight = new THREE.DirectionalLight(0xfff0d8, 2.6);
    sunLight.position.copy(sun).multiplyScalar(100);
    this.scene.add(sunLight);

    // Sky dome with a soft sun glow.
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sd: { value: sun } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 d;uniform vec3 sd;void main(){float y=max(d.y,0.);vec3 c=mix(vec3(.72,.81,.88),vec3(.17,.38,.66),pow(y,.55));float s=max(dot(normalize(d),sd),0.);c+=vec3(1.,.9,.7)*pow(s,240.)*1.5+vec3(1.,.85,.6)*pow(s,8.)*.15;gl_FragColor=vec4(c,1.);}',
    })));

    // Terrain.
    const SEG = opts.mobile ? 192 : 384;
    const geo = new THREE.PlaneGeometry(this.W, this.W, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    // Ease the edges down to the valley floor so the terrain never ends in a cliff.
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const e = Math.max(Math.abs(x), Math.abs(z)) / (this.W / 2);
      const k = Math.min(1, Math.max(0, (e - 0.86) / 0.14));
      pos.setY(i, this.hAt(x, z) * (1 - k * k * (3 - 2 * k)));
    }
    geo.computeVertexNormals();
    assets.trailTex.minFilter = THREE.LinearMipmapLinearFilter;
    assets.trailTex.anisotropy = 4;
    this.ground = new THREE.ShaderMaterial({
      uniforms: {
        tr: { value: assets.trailTex }, lm: { value: assets.lightTex }, sd: { value: sun }, fc: { value: fogColor },
        cp: { value: new THREE.Vector3() }, Wd: { value: this.W }, fd: { value: 0.0042 }, hi: { value: trie.summit.y },
      },
      vertexShader: 'varying vec3 vW;varying vec3 vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: GROUND_FRAG,
    });
    this.terrain = new THREE.Mesh(geo, this.ground);
    this.scene.add(this.terrain);
    // A valley floor running out to the horizon, lost in the haze.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshBasicMaterial({ color: 0xb9cfe0 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05;
    this.scene.add(floor);

    this.plantForest(opts.mobile ? 2500 : 6000);
    this.placeSigns();

    // Summit flag.
    const postMat = new THREE.MeshLambertMaterial({ color: 0x8a5a2b });
    const flag = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5), postMat);
    pole.position.y = 1.1;
    flag.add(pole);
    this.flagCloth = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshLambertMaterial({ color: 0xd85a30, side: THREE.DoubleSide }));
    this.flagCloth.position.set(0.5, 1.9, 0);
    flag.add(this.flagCloth);
    flag.position.copy(this.summit);
    this.scene.add(flag);

    this.buildClouds(opts.mobile ? 90 : 170);

    // The camera follows a smoothed copy of the trunk.
    const raw = trie.trunk.map(([x, z]) => new THREE.Vector3(x, this.hAt(x, z) + 0.4, z));
    for (let i = 0; i < raw.length; i++) {
      const v = new THREE.Vector3();
      let n = 0;
      for (let q = -5; q <= 5; q++) { v.add(raw[Math.max(0, Math.min(raw.length - 1, i + q))]); n++; }
      this.path.push(v.divideScalar(n));
    }
    this.camPos = new THREE.Vector3(30, 80, 240);
    this.look = new THREE.Vector3(this.summit.x, 22, this.summit.z);

    canvas.addEventListener('click', this.onClick);
    canvas.addEventListener('pointermove', this.onHover);
    this.resize();
    this.frame();
  }

  hAt(x: number, z: number) {
    const N = this.N, W = this.W;
    const gx = Math.min(N - 1.001, Math.max(0, (x / W + 0.5) * (N - 1)));
    const gz = Math.min(N - 1.001, Math.max(0, (z / W + 0.5) * (N - 1)));
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, H = this.H;
    const a = H[j * N + i], b = H[j * N + i + 1], c = H[(j + 1) * N + i], d = H[(j + 1) * N + i + 1];
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
  }

  private plantForest(count: number) {
    const { trailPixels, trie } = this.assets;
    const TM = this.assets.trailSize;
    const treeline = trie.summit.y * 0.3;
    const geo = new THREE.ConeGeometry(0.32, 1.5, 6);
    geo.translate(0, 0.75, 0);
    const trees = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), count);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
    let placed = 0;
    for (let tries = 0; placed < count && tries < count * 14; tries++) {
      const x = (Math.random() - 0.5) * this.W * 0.92, z = (Math.random() - 0.5) * this.W * 0.92, y = this.hAt(x, z);
      const lim = treeline + (fbm(x * 0.06, z * 0.06) - 0.5) * 9;
      if (y > lim) continue;
      const slope = Math.hypot(this.hAt(x + 0.6, z) - this.hAt(x - 0.6, z), this.hAt(x, z + 0.6) - this.hAt(x, z - 0.6)) / 1.2;
      if (slope > 0.8 || fbm(x * 0.12 + 5, z * 0.12) < 0.36) continue;
      const tx = Math.floor((x / this.W + 0.5) * TM), tz = Math.floor((z / this.W + 0.5) * TM);
      if (trailPixels[(tz * TM + tx) * 4] > 20) continue; // keep the trail corridors clear
      const k = 0.7 + Math.random() * 0.7 * (1 - (y / lim) * 0.5);
      s.set(k, k * (0.9 + Math.random() * 0.5), k);
      p.set(x, y - 0.1, z);
      m.compose(p, q, s);
      trees.setMatrixAt(placed, m);
      col.setRGB(0.05 + Math.random() * 0.03, 0.1 + Math.random() * 0.05, 0.05 + Math.random() * 0.02, THREE.SRGBColorSpace);
      trees.setColorAt(placed, col);
      placed++;
    }
    trees.count = placed;
    this.scene.add(trees);
  }

  /*
   * Trail signs: a thick wooden board held between two posts that stand just
   * outside its ends, so no post ever passes through the board. The name is
   * painted on both faces, each the right way round, and every sign turns
   * on its posts to face the viewer as the camera moves (see frame()).
   */
  private placeSigns() {
    const { trie, labels } = this.assets;
    const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2f });
    const postWood = new THREE.MeshLambertMaterial({ color: 0x4a321d });
    // big: a section sign; 'wide': the long boards at the trailhead and the summit.
    const make = (x: number, z: number, face: THREE.Vector2, text: string, big: boolean | 'wide', pick: { kind: 'item' | 'node'; id: string }) => {
      const wide = big === 'wide';
      const bw = wide ? 3.6 : big ? 2.3 : 1.7, bh = wide ? 0.8 : big ? 0.72 : 0.52, bt = 0.08, lift = big ? 1.25 : 0.95, postR = wide ? 0.08 : 0.06;
      const g = new THREE.Group();
      // The long boards ignore the haze, so they stay crisp from far away.
      const board = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bt), wide ? new THREE.MeshLambertMaterial({ color: 0x6b4a2f, fog: false }) : wood);
      board.position.set(0, lift + bh / 2, 0);
      g.add(board);
      const tex = signTexture(text, !!big, wide ? Math.round(512 * (3.6 / 0.8) / (2.3 / 0.72)) : 512);
      const faceGeo = new THREE.PlaneGeometry(bw * 0.96, bh * 0.92);
      const faceMat = new THREE.MeshLambertMaterial({ map: tex, fog: !wide });
      const front = new THREE.Mesh(faceGeo, faceMat);
      front.position.set(0, lift + bh / 2, bt / 2 + 0.004);
      const back = new THREE.Mesh(faceGeo, faceMat);
      back.position.set(0, lift + bh / 2, -bt / 2 - 0.004);
      back.rotation.y = Math.PI; // turned round, so the back reads correctly too
      g.add(front, back);
      // Posts sit outside the board's ends and run a little into the ground for slopes.
      const postH = lift + bh + 0.12 + 0.6;
      const postGeo = new THREE.CylinderGeometry(postR, postR * 1.15, postH, 6);
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, wide ? new THREE.MeshLambertMaterial({ color: 0x4a321d, fog: false }) : postWood);
        post.position.set(side * (bw / 2 + postR + 0.01), postH / 2 - 0.6, 0);
        g.add(post);
      }
      g.position.set(x, this.hAt(x, z), z);
      g.rotation.y = Math.atan2(face.x, face.y); // starting direction; frame() keeps it facing the camera
      this.signs.push(g);
      const at = new THREE.Vector3(x, this.hAt(x, z) + lift + bh / 2, z);
      this.targets.push({ ...pick, at });
      if (wide) this.bigSigns.push({ g, at, baseY: this.hAt(x, z), mid: lift + bh / 2, summit: pick.id === 'summit' });
      this.scene.add(g);
      return g;
    };
    // The trailhead: beside the start of the trail, facing down the hill.
    const [hx, hz] = trie.trunk[0];
    const [ux, uz] = trie.trunk[Math.min(trie.trunk.length - 1, 6)];
    const up = new THREE.Vector2(ux - hx, uz - hz).normalize();
    const side = new THREE.Vector2(-up.y, up.x);
    make(hx + side.x * 1.8 + up.x * 0.6, hz + side.y * 1.8 + up.y * 0.6, up.clone().negate(), 'All of Stefan Cutler ahead', 'wide', { kind: 'node', id: 'trailhead' });
    // The summit: just below the flag, on the side the trail comes up.
    const [ex, ez] = trie.trunk[Math.max(0, trie.trunk.length - 8)];
    const down = new THREE.Vector2(ex - this.summit.x, ez - this.summit.z).normalize();
    const across = new THREE.Vector2(-down.y, down.x);
    make(this.summit.x + down.x * 1.1 + across.x * 1.7, this.summit.z + down.y * 1.1 + across.y * 1.7, down, 'Summit · 14,410 ft', 'wide', { kind: 'node', id: 'summit' });
    trie.nodes.forEach((n) => {
      const out = new THREE.Vector2(n.x - this.summit.x, n.z - this.summit.z).normalize();
      make(n.x, n.z, out, labels.sections[n.section] ?? n.section, true, { kind: 'node', id: n.section });
    });
    trie.branches.forEach((b) => {
      const prev = b.pts[Math.max(0, b.pts.length - 4)];
      const back = new THREE.Vector2(prev[0] - b.end.x, prev[1] - b.end.z);
      if (back.lengthSq() < 1e-6) back.set(b.end.x - this.summit.x, b.end.z - this.summit.z);
      make(b.end.x, b.end.z, back.normalize(), labels.items[b.item] ?? b.item, false, { kind: 'item', id: b.item });
    });
  }

  private buildClouds(count: number) {
    const textures = [cloudTexture(1), cloudTexture(7), cloudTexture(13)];
    for (let i = 0; i < count; i++) {
      const cap = i < count * 0.22;
      const a = Math.random() * Math.PI * 2;
      const r = cap ? Math.random() * 9 : 9 + Math.random() * 13;
      const y = cap ? 3 + Math.random() * 1.5 : (Math.random() - 0.5) * 3.2 * (1 - Math.abs(r - 15) / 14);
      const lum = cap ? 1 : 0.82 + Math.max(0, y) * 0.06;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures[i % 3], transparent: true, depthWrite: false, opacity: cap ? 0.65 : 0.5 + Math.random() * 0.4, color: new THREE.Color(lum, lum, Math.min(1, lum * 1.03)) }));
      sp.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      const k = cap ? 8 + Math.random() * 7 : 6 + Math.random() * 9;
      sp.scale.set(k, k * (cap ? 0.35 : 0.5), 1);
      this.halo.add(sp);
    }
    this.halo.position.set(this.summit.x, this.summit.y - 4.5, this.summit.z);
    this.scene.add(this.halo);
  }

  /*
   * Picking. From the trailhead a sign is only a few pixels across, so an exact
   * hit is nearly impossible. Instead, take the visible sign whose board is
   * nearest the pointer on screen, within a comfortable radius (bigger for
   * fingers). Signs hidden behind the mountain don't count.
   */
  private signAt(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    const radius = this.opts.mobile ? 34 : 24;
    const v = new THREE.Vector3();
    let best: (typeof this.targets)[number] | null = null, bestD = radius;
    for (const t of this.targets) {
      v.copy(t.at).project(this.camera);
      if (v.z > 1 || v.z < -1) continue; // behind the camera
      const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height;
      const d = Math.hypot(sx - clientX, sy - clientY);
      if (d >= bestD) continue;
      // Hidden by the mountain? Look along the line from the camera to the board.
      const toSign = t.at.clone().sub(this.camera.position);
      const dist = toSign.length();
      this.raycaster.set(this.camera.position, toSign.normalize());
      this.raycaster.far = dist - 0.6;
      const blocked = this.raycaster.intersectObject(this.terrain, false).length > 0;
      this.raycaster.far = Infinity;
      if (blocked) continue;
      best = t; bestD = d;
    }
    return best;
  }

  private onClick = (e: MouseEvent) => {
    const t = this.signAt(e.clientX, e.clientY);
    if (!t) return;
    if (t.kind === 'item') this.opts.onPick(t.id);
    else this.opts.onPickNode(t.id);
  };

  private hoverAt = 0;
  private onHover = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - this.hoverAt < 80) return; // a few checks a second is plenty
    this.hoverAt = now;
    this.canvas.style.cursor = this.signAt(e.clientX, e.clientY) ? 'pointer' : '';
  };

  /** 0 = trailhead, 1 = summit. */
  setGoal(t: number) { this.goal = Math.max(0, Math.min(1, t)); }

  /** Fly out to an item's signpost, or back to the trunk with null. */
  focusItem(itemId: string | null) {
    const b = itemId ? this.assets.trie.branches.find((x) => x.item === itemId) : null;
    // Aim at the middle of the board (an item sign's board sits about 1.2 units up).
    this.focus = b ? new THREE.Vector3(b.end.x, this.hAt(b.end.x, b.end.z) + 1.21, b.end.z) : null;
  }

  /** Where the climber is, for the inset map and altitude readout. */
  position() {
    const f = this.cur * (this.path.length - 1);
    // Looking at a sign: report where that sign stands, not the trail below.
    const p = this.focus ? this.focus.clone().setY(this.hAt(this.focus.x, this.focus.z)) : this.path[Math.min(this.path.length - 1, Math.round(f))];
    return { x: p.x, z: p.z, y: p.y, feet: Math.round((((p.y / this.assets.trie.meta.EX) * this.assets.trie.meta.MPU) + this.assets.trie.meta.LO) * 3.28084) };
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private frame = () => {
    this.clock += 0.016;
    this.cur += (this.goal - this.cur) * 0.05;
    const path = this.path;
    const f = this.cur * (path.length - 1), i0 = Math.floor(f), fr = f - i0;
    const p = path[i0].clone().lerp(path[Math.min(path.length - 1, i0 + 1)], fr);
    const ahead = path[Math.min(path.length - 1, i0 + 14)];
    // How close we are to a node, and which one: at a node the camera frames its whole row of signs.
    let near = 0, node = this.assets.trie.nodes[0];
    for (const nd of this.assets.trie.nodes) {
      const w = 1 - Math.min(1, Math.abs(this.cur - nd.t) / 0.03);
      if (w > near) { near = w; node = nd; }
    }
    const out = new THREE.Vector3(p.x - this.summit.x, 0, p.z - this.summit.z);
    if (out.lengthSq() < 1) out.set(0.3, 0, 1);
    out.normalize();
    const over = Math.max(0, 1 - this.cur * 14);
    let want: THREE.Vector3, lookAt: THREE.Vector3;
    if (this.focus) {
      // Stand a few steps in front of the board, on the side the trail comes from,
      // at about eye level, so the painted face fills the view.
      const toTrail = new THREE.Vector3(p.x - this.focus.x, 0, p.z - this.focus.z);
      if (toTrail.lengthSq() < 1e-4) toTrail.copy(out);
      toTrail.normalize();
      want = this.focus.clone().add(toTrail.multiplyScalar(4.2)).add(new THREE.Vector3(0, 0.55, 0));
      lookAt = this.focus.clone();
    } else {
      // Back off far enough that the node's widest row fits across the view (horizontal
      // field of view from the camera's aspect), with room to spare for the card.
      const hHalf = Math.atan(Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect);
      const fit = Math.max(11, (node.spread * 1.35) / Math.tan(hHalf));
      const right = new THREE.Vector3(out.z, 0, -out.x); // the camera's right, looking up the mountain
      const portrait = this.camera.aspect < 1;
      want = p.clone().add(out.clone().multiplyScalar(9 + near * (fit - 9) + over * 150)).add(new THREE.Vector3(0, 4.5 + near * (fit * 0.45 - 4.5) + over * 48 + (this.cur > 0.9 ? 6 : 0), 0));
      // Landscape: nudge the group left of the card. Portrait: the card covers the
      // bottom of the screen, so aim low and the group sits in the open space above it.
      const rowCentre = portrait
        ? new THREE.Vector3(node.x, node.y + 1.1 - fit * 0.2, node.z)
        : new THREE.Vector3(node.x, node.y + 1.1, node.z).add(right.multiplyScalar(node.spread * 0.28));
      lookAt = this.cur > 0.96 ? this.summit.clone().add(new THREE.Vector3(0, 1, 0)) : over > 0.4 ? new THREE.Vector3(this.summit.x, 24, this.summit.z) : near > 0.3 ? rowCentre : ahead.clone().add(new THREE.Vector3(0, 1.5, 0));
    }
    const ground = this.hAt(want.x, want.z);
    if (want.y < ground + 2) want.y = ground + 2;
    this.camPos.lerp(want, 0.045);
    this.look.lerp(lookAt, 0.05);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.look);
    // Every sign turns on its posts to face the viewer, so the name is always readable.
    for (const g of this.signs) g.rotation.y = Math.atan2(this.camPos.x - g.position.x, this.camPos.z - g.position.z);
    // From the opening overview the trailhead board is blown up so its words can be
    // read; it shrinks to normal size as the climb begins. The summit board grows a
    // little with distance so it reads on the way up.
    for (const b of this.bigSigns) {
      const k = b.summit ? THREE.MathUtils.clamp(this.camPos.distanceTo(b.g.position) / 16, 1, 2.2) : 1 + over * 6.5;
      b.g.scale.setScalar(k);
      b.at.y = b.baseY + b.mid * k;
    }
    (this.ground.uniforms.cp.value as THREE.Vector3).copy(this.camPos);
    this.halo.rotation.y += 0.0007;
    this.flagCloth.rotation.y = Math.sin(this.clock * 3) * 0.25;
    // Once the camera has settled, only redraw every few frames: the slow cloud
    // drift doesn't need 60 a second, and phones keep their battery.
    const moved = this.camPos.distanceTo(this.lastCam) + this.look.distanceTo(this.lastLook);
    this.lastCam.copy(this.camPos);
    this.lastLook.copy(this.look);
    this.idleFrames = moved < 0.002 && Math.abs(this.goal - this.cur) < 1e-4 ? this.idleFrames + 1 : 0;
    const every = this.opts.mobile ? 4 : 2;
    if (this.idleFrames < 30 || this.idleFrames % every === 0) this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.frame);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('click', this.onClick);
    this.canvas.removeEventListener('pointermove', this.onHover);
    this.renderer.dispose();
  }
}
