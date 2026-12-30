// The entrance's scene, drawn in code: the sky's pieces, the people, the theater and the 3D world.
// Pure functions that return HTML, so the page draws the sky when the site is built
// (components/home/Entrance.astro) and the browser builds the 3D world for its own screen (play.ts).
// The looks (colours, gradients) are in src/styles/entrance.css, under the same class names.
//
// World units: the eye is at y 0 and the street at y H, 260 below it; z runs away from you, so
// everything ahead is negative. A person is about 320 tall: one unit is about 5.5 mm.
// Every random choice comes from a fixed seed, so the scene is the same on every visit.

/** The perspective: a plane P in front of the eye is drawn at its own size. */
export const P = 900;
/** The floor. */
export const H = 260;
/** The venue's doors. */
export const DZ = -3600;
/** Each of the two doors is LEAF wide (the photo's doors, a little narrowed). */
export const LEAF = 180;
/** Inside, front to back: the stage's top and edge, the proscenium, the light rig, the counter,
 *  the display, the stage's back wall; and the ceiling. */
export const YS = 89, SZ = -5400, PZ = -5460, TZ = -5700, CZ = -5800, BZ = -6000, BKZ = -6300, CEIL = -740;
/** The display is BH tall, its centre at BY. The camera stops BH in front of it, where it fills
 *  the screen exactly: CE is the camera's last move, BY its last rise. */
export const BH = 420, BY = -320, CE = P - BZ - BH;

type Rand = () => number;

/** A small seeded random generator (mulberry32). */
export const seed = (n: number): Rand => () => {
  n |= 0;
  n = (n + 0x6d2b79f5) | 0;
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const f1 = (n: number) => n.toFixed(1);

/** Farther things sink a little into the evening haze: black near, a dark plum far. The press
 *  stays silhouettes all the way (the colour is set once, by the distance at the start). */
function haze(d: number, near = [10, 7, 11], far = [64, 34, 54]) {
  const t = Math.min(1, Math.max(0, (d - 1500) / 3500));
  return `rgb(${near.map((c, i) => Math.round(c + (far[i] - c) * t)).join(',')})`;
}

/* ---------- the sky: drawn once, at build time ---------- */

/** The hillside sign, letter by letter, a little uneven like the real thing. */
export function sign(text: string) {
  const r = seed(3);
  return [...text].map((c) => (c === ' ' ? '<span>&nbsp;</span>' : `<span style="transform:translateY(${f1(r() * 6 - 3)}px) rotate(${f1(r() * 4 - 2)}deg)">${c}</span>`)).join('');
}

/** Sparkles, like a mid-century poster's: thin four-point bursts of different sizes. */
export function sparks() {
  return [[12, 40, 1.6], [27, 96, 0.8], [44, 18, 1.1], [61, 64, 2], [88, 26, 1.2], [94, 118, 0.9], [5, 132, 1.3], [37, 140, 0.7], [74, 150, 1], [53, 120, 0.6], [20, 176, 0.8], [83, 186, 1.4], [68, 22, 0.7], [3, 70, 0.9]]
    .map(([x, y, z]) => `<i class="spark" style="left:${x}%;top:${y}px;--z:${z}"></i>`).join('');
}

/** The ridge of the logo's mountain line, over a 1000-wide hill. */
const RIDGE = [[0, 150], [62, 124], [186, 63], [280, 89], [479, 27], [571, 46], [709, 16], [833, 34], [1000, 48]];

/** The hills: ravines catching moonlight, and the scattered lights of homes below the ridge. */
export function hills() {
  const r = seed(13);
  const ridge = (x: number) => {
    for (let i = 1; i < RIDGE.length; i++) {
      if (x <= RIDGE[i][0]) {
        const [a, b] = [RIDGE[i - 1], RIDGE[i]];
        return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
      }
    }
    return 48;
  };
  let terrain = '';
  [[186, 63], [479, 27], [709, 16], [833, 34]].forEach(([x, y]) => {
    for (const s of [-1, 1]) terrain += `<path d="M${x} ${y}Q${x + s * 30} ${y + 60} ${f1(x + s * (50 + r() * 40))} ${f1(y + 140 + r() * 60)}"/>`;
  });
  let homes = '';
  for (let i = 0; i < 130; i++) {
    const x = r() * 1000, top = ridge(x) + 70, y = top + r() * Math.max(0, 240 - top);
    homes += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r() < 0.2 ? 1.3 : 0.8}" fill="${r() < 0.75 ? '#ffd48a' : '#fff1d0'}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  return { terrain, homes };
}

/** The city: a dim far row and a lit near row of towers, windows in warm, pink and cyan. */
export function city() {
  const r = seed(5), pal = ['#ffe9b8', '#fff6dc', '#ffb3c7', '#9fe8e0', '#ffd08a'];
  let s = '<defs>' + pal.map((c, i) => `<pattern id="lo-w${i}" width="5" height="6" patternUnits="userSpaceOnUse"><rect x="1.2" y="1.2" width="2" height="2.6" fill="${c}"/></pattern>`).join('') + '</defs>';
  for (const [lo, hi, col, op] of [[18, 70, '#8a6a9e', 0.35], [26, 124, '#45305f', 0.85]] as const) {
    let x = -10;
    while (x < 1010) {
      const w = 10 + r() * 26, hh = lo + r() * (hi - lo) * (r() < 0.25 ? 1 : 0.6), y = 130 - hh, c = Math.floor(r() * pal.length);
      s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}" fill="${col}"/><rect x="${f1(x + 2)}" y="${f1(y + 3)}" width="${f1(w - 4)}" height="${f1(hh - 3)}" fill="url(#lo-w${c})" opacity="${(op * (0.4 + r() * 0.6)).toFixed(2)}"/>`;
      if (hh > 80 && r() < 0.7) s += `<rect x="${f1(x + w / 2 - 0.8)}" y="${f1(y - 9)}" width="1.6" height="9" fill="${col}"/><circle cx="${f1(x + w / 2)}" cy="${f1(y - 10)}" r="1.7" fill="#ff4040"/>`;
      if (hh > 60 && r() < 0.45) s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="2.4" fill="${pal[c]}"/>`;
      x += w + r() * 4;
    }
  }
  return s;
}

/* ---------- the people and props, as reusable drawings ---------- */

/** A palm: ringed trunk plus fronds made of leaflets. */
function palm() {
  const cx = 232, cy = 130;
  let d = '';
  [-176, -152, -130, -106, -82, -58, -34, -10, 8].forEach((deg, i) => {
    const a = (deg * Math.PI) / 180, L = 200 + ((i * 37) % 44);
    const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.5 + L * 0.45 * Math.abs(Math.cos(a)) + 30;
    const mx = cx + Math.cos(a) * L * 0.5, my = cy + Math.sin(a) * L * 0.6 - 18;
    d += `M${cx} ${cy}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`;
    for (let t = 0.14; t < 0.97; t += 0.06) {
      const x = (1 - t) ** 2 * cx + 2 * (1 - t) * t * mx + t * t * ex, y = (1 - t) ** 2 * cy + 2 * (1 - t) * t * my + t * t * ey;
      const tx = 2 * (1 - t) * (mx - cx) + 2 * t * (ex - mx), ty = 2 * (1 - t) * (my - cy) + 2 * t * (ey - my), n = Math.hypot(tx, ty);
      const ux = tx / n, uy = ty / n, len = 48 * (1 - t * 0.55);
      for (const g of [-0.95, 0.95]) {
        const lx = ux * Math.cos(g) - uy * Math.sin(g), ly = ux * Math.sin(g) + uy * Math.cos(g);
        d += `M${f1(x)} ${f1(y)}l${f1(lx * len)} ${f1(ly * len + len * 0.45)}`;
      }
    }
  });
  return `<path d="M184 950C196 700 210 420 224 134L240 134C228 420 218 700 214 950Z"/><path d="M190 900h22M194 820h22M198 740h21M202 660h20M206 580h19M210 500h18M214 420h17M218 340h16M221 260h15" stroke="rgba(255,200,210,.14)" stroke-width="3"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="226" cy="140" r="9"/><circle cx="240" cy="144" r="8"/><circle cx="232" cy="150" r="8"/>`;
}

/** The press artwork the store licensed, traced to outlines: groups of three photographers, with
 *  their lenses and flash heads measured, in press.art.ts (licensed for this site only, see
 *  AGENTS.md). Where that file is missing the scene uses the drawn photographers instead. */
interface PressGroup {
  w: number;
  h: number;
  d: string;
  lenses: [number, number, number][];
  flashes: { cx: number; cy: number; w: number; h: number; deg: number }[];
}
const PRESS: PressGroup[] | null = Object.values(import.meta.glob<{ PRESS: PressGroup[] }>('./press.art.ts', { eager: true }))[0]?.PRESS ?? null;
/** Scene units per pixel of the artwork: its standing photographers come out about 320 tall. */
const PX = 0.275;

/** The photographed press: cut-outs in public/entrance, r tall for each unit wide, the lens at fx,
 *  fy in percent, and cw: how much of the card's width is the chest, so every head comes out about
 *  the same size. Half people (head and chest) are laid over a silhouette's body or crouch at the
 *  rope; the one whole figure stands in the line by himself. */
interface Card { src: string; r: number; fx: number; fy: number; cw: number }
const HALVES: Card[] = [
  { src: 'pap-shirt', r: 1.118, fx: 46.9, fy: 37.7, cw: 0.59 },
  { src: 'pap-blue', r: 1.325, fx: 33.4, fy: 29.6, cw: 0.85 },
  { src: 'pap-orange', r: 0.959, fx: 54.7, fy: 29.6, cw: 0.78 },
  { src: 'pap-stripe', r: 1.335, fx: 48.5, fy: 32.2, cw: 0.88 },
  { src: 'pap-tank', r: 0.864, fx: 58.8, fy: 35.8, cw: 0.53 },
  { src: 'pap-lens', r: 1.453, fx: 45.4, fy: 17.7, cw: 0.85 },
  { src: 'pap-cap', r: 1.281, fx: 41.7, fy: 30.1, cw: 0.8 },
];
const WHOLE: Card & { w: number; up: number } = { src: 'pap-hood', r: 1.631, fx: 5.5, fy: 21.4, cw: 1, w: 142, up: 96 };
/** How wide each silhouette's chest is, in artwork units, in the order of its lenses: a half person
 *  laid over it is sized from that. */
const CHEST = [[200, 160, 250], [170, 250, 230]];

/** A press group's drawing: the outline, then the glossy lenses and the white flash heads. */
/** The die-cut edge: the outline of every piece of the drawing but the smallest gaps, which would
 *  draw white scribbles. */
function edge(d: string) {
  return d.split(/(?=M)/).filter((sp) => {
    const n = sp.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return (x1 - x0) * (y1 - y0) > 2500;
  }).join('');
}
function pressGroup(g: PressGroup) {
  return `<path d="${edge(g.d)}" fill="none" stroke="#fff" stroke-width="18" stroke-linejoin="round"/><path d="${g.d}" fill-rule="evenodd"/>` + g.lenses.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lo-lens)"/><circle cx="${x}" cy="${y}" r="${f1(r - 1.5)}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/>`).join('')
    + g.flashes.map((f) => `<rect x="${f1(f.cx - f.w / 2)}" y="${f1(f.cy - f.h / 2)}" width="${f.w}" height="${f.h}" rx="3" fill="#fff"${f.deg ? ` transform="rotate(${f.deg} ${f.cx} ${f.cy})"` : ''}/>`).join('');
}

/** Points and directions, for drawing figures. A point marked sharp (third value 1) is a crisp
 *  fold; the rest of an outline runs in smooth curves, like a hand-cut silhouette. */
type V = [number, number];
type Pt = V | [number, number, 1];
const plus = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k];
const dir = (a: V, b: V): V => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const nrm = (u: V): V => [-u[1], u[0]];
const sharp = (p: V): Pt => [p[0], p[1], 1];

/** A closed outline through the points: smooth curves everywhere, a tighter turn at a point marked
 *  sharp (never a spike). `wob` lays a slight, steady unevenness along each edge, the way cloth
 *  never runs dead straight; it is the same every time (no randomness), so the art never shifts. */
function blob(ps: Pt[], wob = 0) {
  if (wob) {
    const out: Pt[] = [];
    ps.forEach((p, i) => {
      const q = ps[(i + 1) % ps.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
      out.push(p);
      if (l < 9) return;
      const t = Math.sin(p[0] * 12.9898 + p[1] * 78.233) * 43758.5453, j = (t - Math.floor(t) - 0.5) * 2 * wob;
      out.push([p[0] + dx * 0.5 - (dy / l) * j, p[1] + dy * 0.5 + (dx / l) * j]);
    });
    ps = out;
  }
  const n = ps.length, g = (i: number) => ps[(i + n) % n];
  let d = `M${f1(ps[0][0])} ${f1(ps[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), kb = b[2] ? 1 / 16 : 1 / 6, kc = c[2] ? 1 / 16 : 1 / 6;
    d += `C${f1(b[0] + (c[0] - a[0]) * kb)} ${f1(b[1] + (c[1] - a[1]) * kb)} ${f1(c[0] - (e[0] - b[0]) * kc)} ${f1(c[1] - (e[1] - b[1]) * kc)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return `<path d="${d}Z"/>`;
}

/** A sleeve or trouser leg: from `a` (inside the body), bent at `m`, to the cuff or hem at `e`.
 *  Fuller round the outside of the bend, a fold in the crook, a turned cuff. */
function tube(a: V, m: V, e: V, wa: number, wm: number, we: number, cuff = 2, fold = true) {
  const u1 = dir(a, m), u2 = dir(m, e), n1 = nrm(u1), n2 = nrm(u2);
  const L1 = Math.hypot(m[0] - a[0], m[1] - a[1]), L2 = Math.hypot(e[0] - m[0], e[1] - m[1]);
  const out = u2[0] * n1[0] + u2[1] * n1[1] > 0 ? -1 : 1;
  const bx = n1[0] + n2[0], by = n1[1] + n2[1], bl = Math.hypot(bx, by) || 1, nm: V = [bx / bl, by / bl];
  const side = (s: number): Pt[] => {
    const big = s === out, q = (p: V, n: V, w: number) => plus(p, n, s * w);
    const crook: Pt[] = big || !fold ? [] : [q(plus(m, u2, L2 * 0.2), n2, (wm / 2) * 0.96), sharp(q(plus(m, u2, L2 * 0.28), n2, (wm / 2) * 0.74)), q(plus(m, u2, L2 * 0.36), n2, (wm + we) / 4)];
    return [
      sharp(q(a, n1, wa / 2)),
      q(plus(a, u1, L1 * 0.5), n1, (wa + wm) / 4 + (big ? 1 : -0.3)),
      big ? q(m, nm, (wm / 2) * 1.06) : fold ? sharp(q(m, nm, (wm / 2) * 0.8)) : q(m, nm, (wm / 2) * 0.96),
      ...crook,
      q(plus(m, u2, L2 * 0.64), n2, (wm + we) / 4 + (big ? 0.5 : 0)),
      ...(fold ? [] : [q(plus(e, u2, -9), n2, we / 2 - 0.5), sharp(q(plus(e, u2, -6), n2, we / 2 + 1.2))]) as Pt[],
      q(e, n2, we / 2),
      sharp(q(plus(e, u2, 1.5), n2, we / 2 + cuff)),
      q(plus(e, u2, 5), n2, we / 2 + cuff * 0.4),
    ];
  };
  return blob([...side(1), ...side(-1).reverse()], 1.1);
}

/** A hand closed round the camera or a phone: a mitten from the wrist toward `t`, `z` long. */
function fist(w: V, t: V, z: number) {
  const u = dir(w, t), n = nrm(u), p = (a: number, b: number) => plus(plus(w, u, a), n, b);
  return blob([p(-2, z * 0.5), p(z * 0.55, z * 0.62), p(z * 1.05, z * 0.4), p(z * 1.25, 0), p(z * 1.05, -z * 0.42), p(z * 0.5, -z * 0.6), p(-2, -z * 0.5)]);
}

/** A shoe under the trouser hem, its sole at `x, y`, the toe turned out to `side`. */
const boot = (x: number, y: number, side: number, z = 1) => blob(([[-13, -10], [4, -13], [15, -9], [22, -3], [20, 1, 1], [-14, 1, 1], [-16, -5]] as const).map(([dx, dy, k]) => (k ? sharp([x + side * dx * z, y + dy * z]) : [x + side * dx * z, y + dy * z]) as Pt));

/** A jacket or coat from the front: sloped shoulders, a crease down each side, and for an open
 *  jacket the two front panels dropping a little below the hem with a gap between. */
function jacket(cx: number, top: number, sw: number, ww: number, hw: number, bot: number, open = true) {
  const h = bot - top, X = (dx: number, y: number): V => [cx + dx, y];
  const half = (s: number): Pt[] => [
    X(s * 11, top - 3),
    X(s * sw * 0.3, top + 2),
    X(s * (sw / 2 - 5), top + 8),
    X(s * (sw / 2), top + 20),
    X(s * (sw / 2 - 2), top + h * 0.32),
    sharp(X(s * (ww / 2), top + h * 0.5)),
    X(s * (ww / 2 + 1), top + h * 0.6),
    X(s * (hw / 2), bot - 14),
    sharp(X(s * (hw / 2), bot)),
    ...(open ? [X(s * hw * 0.28, bot + 2), sharp(X(s * 5, bot + 6)), sharp(X(s * 2, bot - 8))] : [X(s * hw * 0.25, bot + 1)]),
  ];
  return blob([...half(-1), ...half(1).reverse()], 1.3);
}

/** A limb: joints (x, y, width) joined by tapered segments, rounded at each bend. Overlapping
 *  shapes of one fill read as one silhouette. */
type Joint = [number, number, number];
function limb(js: Joint[]) {
  let d = '';
  for (let i = 0; i < js.length - 1; i++) {
    const [x0, y0, w0] = js[i], [x1, y1, w1] = js[i + 1];
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    d += `M${f1(x0 + (nx * w0) / 2)} ${f1(y0 + (ny * w0) / 2)}L${f1(x1 + (nx * w1) / 2)} ${f1(y1 + (ny * w1) / 2)}L${f1(x1 - (nx * w1) / 2)} ${f1(y1 - (ny * w1) / 2)}L${f1(x0 - (nx * w0) / 2)} ${f1(y0 - (ny * w0) / 2)}Z`;
  }
  return `<path d="${d}"/>` + js.slice(1).map(([x, y, w]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w / 2)}"/>`).join('');
}

/** A head, its neck and ears, and hair: short, a cap (brim to one side), long, a bun, a ponytail,
 *  curls, spiked up, a beanie. */
type Hair = 'short' | 'cap' | 'long' | 'bun' | 'pony' | 'curls' | 'spiky' | 'beanie';
function head(cx: number, cy: number, k: number, hair: Hair, side = 1) {
  const rx = 15 * k, ry = 18 * k, c = (x: number, y: number, r: number) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>`;
  let s = `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}"/><rect x="${f1(cx - 7 * k)}" y="${f1(cy + ry - 6)}" width="${f1(14 * k)}" height="${f1(16 * k)}"/>`;
  s += `<ellipse cx="${f1(cx - rx)}" cy="${f1(cy + 2)}" rx="${f1(3.5 * k)}" ry="${f1(6 * k)}"/><ellipse cx="${f1(cx + rx)}" cy="${f1(cy + 2)}" rx="${f1(3.5 * k)}" ry="${f1(6 * k)}"/>`;
  if (hair === 'short') s += `<ellipse cx="${f1(cx + side * 2)}" cy="${f1(cy - 7 * k)}" rx="${f1(rx + 1.5)}" ry="${f1(13 * k)}"/>` + c(cx - side * 9 * k, cy - 15 * k, 6 * k);
  if (hair === 'cap') s += `<path d="M${f1(cx - rx - 2)} ${f1(cy - 4 * k)}Q${f1(cx - rx)} ${f1(cy - ry - 6)} ${f1(cx)} ${f1(cy - ry - 6)}Q${f1(cx + rx)} ${f1(cy - ry - 6)} ${f1(cx + rx + 2)} ${f1(cy - 4 * k)}Z"/><path d="M${f1(cx + side * rx * 0.4)} ${f1(cy - 8 * k)}L${f1(cx + side * (rx + 20 * k))} ${f1(cy - 3 * k)}L${f1(cx + side * rx * 0.4)} ${f1(cy - 1 * k)}Z"/>`;
  if (hair === 'long') s += `<path d="M${f1(cx - rx - 3)} ${f1(cy - 2)}Q${f1(cx - rx - 4)} ${f1(cy - ry - 5)} ${f1(cx)} ${f1(cy - ry - 4)}Q${f1(cx + rx + 4)} ${f1(cy - ry - 5)} ${f1(cx + rx + 3)} ${f1(cy - 2)}L${f1(cx + rx + 6)} ${f1(cy + ry + 18 * k)}Q${f1(cx)} ${f1(cy + ry + 24 * k)} ${f1(cx - rx - 6)} ${f1(cy + ry + 18 * k)}Z"/>`;
  if (hair === 'bun') s += `<ellipse cx="${f1(cx)}" cy="${f1(cy - 6 * k)}" rx="${f1(rx + 1)}" ry="${f1(13 * k)}"/>` + c(cx + side * 4 * k, cy - ry - 7 * k, 8 * k);
  if (hair === 'pony') s += `<ellipse cx="${f1(cx)}" cy="${f1(cy - 6 * k)}" rx="${f1(rx + 1)}" ry="${f1(13 * k)}"/>` + limb([[cx + side * rx * 0.8, cy - 10 * k, 9 * k], [cx + side * (rx + 8 * k), cy + 10 * k, 8 * k], [cx + side * (rx + 5 * k), cy + 30 * k, 4 * k]]);
  if (hair === 'spiky') s += blob([[cx - rx - 2, cy - 1], [cx - rx - 3, cy - 10 * k], [cx - rx + 1, cy - 23 * k], [cx - 9 * k, cy - 22 * k], [cx - 5 * k, cy - 28 * k], [cx, cy - 24 * k], [cx + 6 * k, cy - 29 * k], [cx + 10 * k, cy - 24 * k], [cx + rx + 1, cy - 25 * k], [cx + rx + 2, cy - 15 * k], [cx + rx + 2, cy - 2], [cx, cy - 10 * k]]);
  if (hair === 'beanie') s += blob([[cx - rx - 2, cy - 2 * k], [cx - rx - 1, cy - 14 * k], [cx - 8 * k, cy - ry - 7 * k], [cx + 8 * k, cy - ry - 7 * k], [cx + rx + 1, cy - 14 * k], [cx + rx + 2, cy - 2 * k]]) + `<rect x="${f1(cx - rx - 3)}" y="${f1(cy - 9 * k)}" width="${f1(2 * rx + 6)}" height="${f1(9 * k)}" rx="3"/>`;
  if (hair === 'curls') for (const [dx, dy, r] of [[-11, -10, 7], [-3, -16, 8], [7, -15, 8], [13, -7, 6.5], [-14, -1, 5.5], [15, 1, 5]]) s += c(cx + dx * k, cy + dy * k, r * k);
  return s;
}

interface Pose {
  w: number;
  h: number;
  /** Where the flash fires, in percent of the box. */
  fx: number;
  fy: number;
  /** The whole figure, one fill. */
  body: string;
  /** Camera body x, y, w, h; flash head x, y; lens x, y, radius; flash head w, h (24 by 20 if left out). */
  cam: number[];
}

/** The camera's parts, so the flash's place in percent follows from them. */
const at = (w: number, h: number, cam: number[]) => ({ w, h, cam, fx: ((cam[4] + (cam[9] ?? 24) / 2) / w) * 100, fy: ((cam[5] + (cam[10] ?? 20) / 2) / h) * 100 });

/** Photographers, drawn as press silhouettes at true proportions: about 7.5 heads tall, shoulders a
 *  quarter of the height, legs nearly half, the camera only a little over life size so the lens and
 *  flash read as gear and not as a face. Elbows tucked (A), down on one knee (B), the camera held up
 *  over the crowd (C), a cap and a bag with one elbow out level (D), an elbow over the head (E). */
const POSES: Record<'A' | 'B' | 'C' | 'D' | 'E', Pose> = (() => {
  const legs = (l: V[], r: V[], ground: number, lw = 27, rw = 27) => tube(l[0], l[1], l[2], lw, lw - 5, lw - 7, 1.2, false) + tube(r[0], r[1], r[2], rw, rw - 5, rw - 7, 1.2, false) + boot(l[2][0] - 2, ground, -1, 0.9) + boot(r[2][0] + 2, ground, 1, 0.9);
  const arm = (s: V, e: V, w: V, t: V) => tube(s, e, w, 19, 16, 12, 1.6) + fist(plus(w, dir(e, w), 2), t, 12);
  const A: Pose = { ...at(200, 344, [87, 35, 26, 19, 105, 17, 100, 45, 9.5, 14, 9]),
    body: legs([[90, 192], [86, 268], [80, 329]], [[110, 192], [118, 268], [127, 329]], 342, 28, 26) + jacket(100, 68, 78, 70, 72, 198)
      + arm([76, 96], [54, 110], [84, 60], [90, 46]) + arm([124, 96], [144, 118], [118, 62], [110, 46]) + head(100, 42, 0.8, 'spiky') };
  const B: Pose = { ...at(200, 244, [87, 39, 26, 19, 72, 35, 100, 49, 9.5, 9, 14]),
    // leaning in over the raised knee: the back rounds, the jacket rides up over the thigh
    body: tube([92, 160], [78, 224], [58, 233], 30, 25, 21, 1.2, false) + boot(52, 242, -1, 0.9) + tube([114, 158], [146, 168], [144, 230], 31, 26, 21, 1.2, false) + boot(148, 242, 1, 0.9)
      + jacket(100, 74, 86, 82, 86, 166) + arm([76, 100], [56, 118], [84, 64], [90, 50]) + arm([124, 100], [146, 122], [118, 66], [110, 50]) + head(100, 46, 0.8, 'beanie') };
  const C: Pose = { ...at(200, 404, [87, 34, 26, 19, 105, 16, 100, 44, 9.5, 14, 9]),
    body: legs([[90, 252], [84, 328], [78, 389]], [[110, 252], [114, 328], [121, 389]], 402) + jacket(100, 128, 78, 70, 72, 258)
      + arm([72, 154], [46, 100], [82, 66], [88, 50]) + arm([128, 154], [154, 100], [118, 66], [112, 50]) + head(100, 102, 0.8, 'short', -1) };
  const D: Pose = { ...at(200, 344, [87, 35, 26, 19, 84, 17, 100, 45, 9.5, 14, 9]),
    body: legs([[90, 192], [88, 268], [85, 329]], [[110, 192], [116, 268], [121, 329]], 342, 26, 28) + jacket(100, 68, 80, 72, 74, 200)
      // a camera bag on the hip, its strap across the chest
      + tube([126, 78], [100, 128], [70, 176], 4, 4, 4, 0, false) + '<rect x="56" y="168" width="26" height="30" rx="4"/>'
      + arm([76, 96], [56, 114], [84, 60], [90, 46]) + arm([124, 96], [160, 86], [122, 58], [112, 46]) + head(100, 42, 0.8, 'cap', 1) };
  const E: Pose = { ...at(200, 344, [87, 35, 26, 19, 119, 30, 100, 45, 9.5, 9, 14]),
    body: legs([[90, 192], [84, 268], [76, 328]], [[110, 192], [122, 266], [136, 327]], 342, 27, 28) + jacket(100, 68, 78, 70, 72, 198)
      + arm([76, 94], [40, 50], [80, 26], [96, 32]) + arm([124, 96], [144, 118], [118, 62], [110, 46]) + head(100, 42, 0.8, 'short') };
  return { A, B, C, D, E };
})();

/** A photographer, as a press silhouette: one flat black figure, the camera over the face, then the
 *  two things that catch the light, the flash head's white edge and the glossy lens in its thick
 *  black ring. The flash sits on a stem above the camera or on a bar beside it. */
function photographer(p: Pose) {
  const [x, y, w, h, fx, fy, lx, ly, lr, fw = 24, fh = 20] = p.cam;
  const stem = fy + fh <= y + 2 ? `<rect x="${fx + fw / 2 - 2}" y="${fy + fh - 1}" width="4" height="${y - fy - fh + 2}"/>`
    : fx + fw <= x ? `<rect x="${fx + fw - 1}" y="${fy + fh / 2 - 2}" width="${x - fx - fw + 2}" height="4"/>`
    : `<rect x="${x + w - 1}" y="${fy + fh / 2 - 2}" width="${fx - x - w + 2}" height="4"/>`;
  return `${p.body}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><rect x="${f1(x + w * 0.32)}" y="${f1(y - h * 0.28)}" width="${f1(w * 0.36)}" height="${f1(h * 0.42)}" rx="2"/>${stem}<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="2" stroke="#fff" stroke-width="2"/><circle cx="${lx}" cy="${ly}" r="${f1(lr + 3)}"/><circle cx="${lx}" cy="${ly}" r="${lr}" fill="url(#lo-lens)"/><circle cx="${lx}" cy="${ly}" r="${f1(lr - 0.8)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>`;
}

/** The trophy at the doors: a gold figure holding the logo's mountain up over its head, in inked
 *  comic style (flat gold, a light and a dark side, black ink lines), on a black two-tier base
 *  with white glints. The brand's own award, not any real one. */
function statue() {
  const ink = 'stroke="#15100a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const body = 'M90 516L86 470Q82 420 80 372Q78 330 83 300Q70 272 65 238Q63 222 76 216L92 210H108L124 216Q137 222 135 238Q130 272 117 300Q122 330 120 372Q118 420 114 470L110 516Z';
  const arms = 'M74 224Q50 172 63 116L72 88M126 224Q150 172 137 116L128 88';
  const peak = 'M34 92L64 54L80 66L102 30L122 54L138 44L166 92Z';
  return `<g ${ink}>`
    // the base: two black tiers and the gold plate the figure stands on
    + '<path d="M22 598Q22 584 100 584Q178 584 178 598V620Q178 636 100 636Q22 636 22 620Z" fill="#141210"/>'
    + '<path d="M42 542Q42 528 100 528Q158 528 158 542V588Q158 600 100 600Q42 600 42 588Z" fill="#1b1815"/>'
    + '<path d="M56 520Q56 508 100 508Q144 508 144 520V532Q144 544 100 544Q56 544 56 532Z" fill="#e9a93a"/>'
    + `<path d="${arms}" fill="none" stroke-width="27"/><path d="${body}" fill="#f0b240"/><ellipse cx="100" cy="186" rx="16" ry="20" fill="#f0b240"/>`
    + `<path d="${peak}" fill="#f4bd4c"/></g>`
    + `<path d="${arms}" fill="none" stroke="#f0b240" stroke-width="17" stroke-linecap="round"/>`
    // light on the left, shade on the right, a few ink lines
    + '<path d="M85 304Q80 340 84 380Q86 430 90 468L95 468Q91 420 91 372Q89 334 92 304ZM74 232Q73 262 84 292L90 289Q82 262 83 232Z" fill="#ffe08a"/>'
    + '<path d="M113 306Q117 340 115 380Q113 428 109 468L105 468Q108 420 109 372Q110 336 107 306ZM126 232Q127 262 116 292L111 289Q119 262 117 232Z" fill="#c4861c"/>'
    + '<ellipse cx="94" cy="180" rx="5" ry="8" fill="#ffe8a8"/><path d="M60 88L71 66L80 72ZM102 36L96 58L108 50Z" fill="#ffe08a"/>'
    + '<path d="M88 254Q100 262 112 254M100 300V330M90 420Q94 426 92 434M110 420Q106 426 108 434M64 120L66 108M136 120L134 108" fill="none" stroke="#15100a" stroke-width="2.5" stroke-linecap="round"/>'
    + '<path d="M126 548Q132 562 128 580M150 600Q156 610 152 624M60 604Q57 612 60 622" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>';
}

/** The drawings the world reuses (photographers, the palm) and the shared gradients, in one
 *  hidden SVG on the page. */
export function sprite() {
  const symbols = (Object.keys(POSES) as (keyof typeof POSES)[]).map((k) => `<symbol id="lo-p${k}" viewBox="0 0 ${POSES[k].w} ${POSES[k].h}">${photographer(POSES[k])}</symbol>`).join('');
  const press = (PRESS ?? []).map((g, i) => `<symbol id="lo-g${i}" viewBox="0 0 ${g.w} ${g.h}">${pressGroup(g)}</symbol><symbol id="lo-g${i}m" viewBox="0 0 ${g.w} ${g.h}"><g transform="matrix(-1 0 0 1 ${g.w} 0)">${pressGroup(g)}</g></symbol>`).join('');
  return `${symbols}${press}<symbol id="lo-palm" viewBox="0 0 420 950">${palm()}</symbol><symbol id="lo-statue" viewBox="0 0 200 640">${statue()}</symbol><defs>
<radialGradient id="lo-lens" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#d8d8d8"/><stop offset=".28" stop-color="#7a7a7a"/><stop offset=".7" stop-color="#252525"/><stop offset="1" stop-color="#050505"/></radialGradient>
<linearGradient id="lo-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3dc" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7c0" stop-opacity=".04"/></linearGradient>
</defs>`;
}

/** A row of the crowd behind the press: full-height adults on the same floor, in coats, jackets
 *  and dresses, hair of every kind, arms down or a phone held up. */
function crowd(r: Rand) {
  const hairs: Hair[] = ['short', 'long', 'bun', 'pony', 'curls', 'cap', 'spiky', 'long', 'beanie', 'short'];
  let s = '', ph = '';
  for (let i = 0; i < 8; i++) {
    const x = 24 + i * 54 + r() * 12, k = 0.9 + r() * 0.16, side = r() < 0.5 ? -1 : 1;
    const top = 330 - (262 + r() * 36), hy = top + 18 * k, nk = hy + 30 * k, sw = (60 + r() * 12) * k;
    const coat = r() < 0.35, bot = coat ? 330 - 70 - r() * 40 : nk + 112 * k;
    s += head(x, hy, k, hairs[Math.floor(r() * hairs.length)], side) + jacket(x, nk, sw, sw * 0.9, coat ? sw * 0.98 : sw * 0.9, bot, !coat);
    // legs to the floor
    for (const sx of [-1, 1]) s += tube([x + sx * 11 * k, bot - 10], [x + sx * 12 * k, bot + (330 - bot) * 0.5], [x + sx * 13 * k, 334], 26 * k, 22 * k, 20 * k, 1, false);
    // arms: down at the sides, or one up with a phone
    const up = r() < 0.38;
    for (const sx of [-1, 1]) {
      const shx = x + sx * (sw / 2 - 6), shy = nk + 12;
      if (up && sx === side) {
        const px = x + sx * 20, py = top - 30 - r() * 16;
        s += tube([shx, shy], [shx + sx * 12, shy - 40], [px, py + 26], 21 * k, 18 * k, 14 * k, 1.5) + fist([px, py + 26], [px, py], 13 * k);
        ph += `<rect x="${f1(px - 11)}" y="${f1(py - 13)}" width="22" height="32" rx="4" fill="#fff2f4" opacity=".22"/><rect x="${f1(px - 6)}" y="${f1(py - 8)}" width="12" height="21" rx="2" fill="#fff6f0"/>`;
      } else {
        s += tube([shx, shy], [shx + sx * 6, shy + 52 * k], [shx + sx * 2, shy + 98 * k], 21 * k, 18 * k, 14 * k, 1.5) + fist([shx + sx * 2, shy + 98 * k], [shx + sx * 2, shy + 130 * k], 13 * k);
      }
    }
  }
  return `<svg viewBox="0 0 440 330">${s}${ph}</svg>`;
}

/** A row of theater seats seen from behind, most of them taken. */
function seats(r: Rand, wb: number) {
  const n = Math.max(3, Math.floor(wb / 96)), pw = wb / n;
  let a = '', b = '', ph = '';
  for (let i = 0; i < n; i++) {
    const x0 = i * pw + 5, x1 = (i + 1) * pw - 5, cx = (i + 0.5) * pw;
    if (r() < 0.62) {
      const hr = 14 + r() * 3, hy = 48 + r() * 16, sw = 26 + r() * 6;
      a += `<path d="M${f1(cx - sw)} 104Q${f1(cx - sw + 2)} ${f1(hy + hr + 12)} ${f1(cx - 11)} ${f1(hy + hr + 6)}H${f1(cx + 11)}Q${f1(cx + sw - 2)} ${f1(hy + hr + 12)} ${f1(cx + sw)} 104Z"/><circle cx="${f1(cx)}" cy="${f1(hy)}" r="${f1(hr)}"/>`;
      if (r() < 0.1) {
        a += `<path d="M${f1(cx + 16)} ${f1(hy + hr + 10)}L${f1(cx + 17)} ${f1(hy - 24)}" fill="none" stroke="#0c090e" stroke-width="8" stroke-linecap="round"/>`;
        ph += `<rect x="${f1(cx + 6)}" y="${f1(hy - 56)}" width="22" height="30" rx="4" fill="#dfeaff" opacity=".2"/><rect x="${f1(cx + 11)}" y="${f1(hy - 51)}" width="12" height="20" rx="2" fill="#eaf2ff"/>`;
      }
    }
    b += `<image href="/entrance/seat.webp" x="${f1(x0)}" y="92" width="${f1(x1 - x0)}" height="168" preserveAspectRatio="none"/>`;
  }
  return `<svg viewBox="0 0 ${f1(wb)} 260"><g fill="#120a10">${a}</g>${ph}${b}</svg>`;
}

/** Folded tees stacked on the counter. */
const STACK = '<svg viewBox="0 0 84 36" style="overflow:visible">' + [0, 1, 2, 3].map((i) => `<rect x="${2 + (i % 2)}" y="${27 - i * 8}" width="80" height="8.5" rx="2" fill="${i % 2 ? '#141414' : '#1f1f1f'}" stroke="#000" stroke-opacity=".6"/>`).join('') + '<path d="M36 6.5l3-2 2 1.5 3-2.5 3 2" fill="none" stroke="#ddd" stroke-width=".8"/></svg>';

/** A red rope between two stanchions. */
const ROPE = '<svg viewBox="0 0 450 80" preserveAspectRatio="none"><path d="M6 12Q225 92 444 12" fill="none" stroke="#5e0610" stroke-width="14" stroke-linecap="round"/><path d="M6 10Q225 88 444 10" fill="none" stroke="#9c1022" stroke-width="9" stroke-linecap="round"/><path d="M6 8Q225 84 444 8" fill="none" stroke="#e04a5c" stroke-width="2.5" opacity=".8" stroke-linecap="round"/><circle cx="7" cy="11" r="6" fill="#e8c062"/><circle cx="443" cy="11" r="6" fill="#e8c062"/></svg>';

/* ---------- placing things in the world ---------- */

/** Long floors, walls and ceilings are cut into pieces no longer than this, so no single piece is
 *  ever both on screen and passing through the camera (the browser would paint it hugely magnified). */
const SEG = 480;

export interface World {
  html: string;
  /** Where each photographer stands, in the order of their flashes in the page. */
  paps: { x: number; z: number }[];
}

/**
 * The whole 3D world for a screen of W by Hh pixels. The street: the carpet, palms, the press in
 * two rows behind the ropes, the crowd behind them, the venue's Deco front with its marquee and
 * doors. Inside: a theater, seats both sides of the aisle, steps up to a stage behind a brick proscenium
 * and red curtains, and on the stage a merch stand whose lit display is the wall of pieces (the
 * page fills the empty `.panel` with its own first screen). `merch` is the sign over the stand. The inside stays lower than the front
 * of the building and inside its width, so none of it shows over the roof from the street.
 */
export function buildWorld(W: number, Hh: number, merch: string): World {
  const s = Hh / 900, R = Math.max(800, W / s / 2 + 140), cw = R + 40, FW = Math.max(1500, R + 520);
  const r = seed(7), Wu = W / s;
  let h = '';
  /** data-out: when the piece leaves the screen for good, if it does before the walk ends. */
  const out = (b: Box) => {
    const t = lastSeen(b, Wu);
    return t < WALK - 0.1 ? ` data-out="${Math.max(0, t + 0.06).toFixed(2)}"` : '';
  };
  /** A standing piece: centred on x, its foot at y. */
  const bb = (c: string, x: number, y: number, z: number, w: number, hh: number, inner = '', st = '') => {
    const o = out({ x0: x - w / 2, x1: x + w / 2, y0: y - hh, y1: y, zn: z, zf: z });
    return `<div class="${c}"${o} style="width:${f1(w)}px;height:${f1(hh)}px;transform:translate3d(${f1(x - w / 2)}px,${f1(y - hh)}px,${f1(z)}px);${st}">${inner}</div>`;
  };
  /** A photo standing on x, its foot at y: the box is built at 1/k of its size and scaled up, so it
   *  is drawn at that small size (soft, like the rest of the collage, and light on memory). */
  const ph = (c: string, x: number, y: number, z: number, w: number, hh: number, k: number, inner = '') => {
    const o = out({ x0: x - w / 2, x1: x + w / 2, y0: y - hh, y1: y, zn: z, zf: z });
    return `<div class="${c}"${o} style="width:${f1(w / k)}px;height:${f1(hh / k)}px;transform:translate3d(${f1(x - w / 2)}px,${f1(y - hh)}px,${f1(z)}px) scale(${k})">${inner}</div>`;
  };
  /** A lying piece (floor, ceiling): from x0 to x1, from z near to z far, at height y, cut into
   *  pieces. `fit` keeps its background whole across the pieces: "size" stretches every layer over
   *  the full length, "pos" only lines up repeating patterns. */
  const fl = (c: string, x0: number, x1: number, zn: number, zf: number, y: number, fit: 'size' | 'pos' = 'size') => {
    const n = Math.ceil((zn - zf) / SEG), L = (zn - zf) / n, T = zn - zf;
    let o = '';
    for (let k = 0; k < n; k++) {
      const a = zn - k * L, b = a - L, off = b - zf;
      const bg = fit === 'size' ? `background-size:100% ${f1(T)}px;background-position:0 ${f1(-off)}px` : `background-position:0 ${f1(-off)}px`;
      o += `<div class="${c}"${out({ x0, x1, y0: y, y1: y, zn: a, zf: b })} style="width:${f1(x1 - x0)}px;height:${f1(L + 1)}px;transform-origin:50% 100%;transform:translate3d(${f1(x0)}px,${f1(y - L - 1)}px,${f1(a)}px) rotateX(90deg);${bg}"></div>`;
    }
    return o;
  };
  /** A floor built at 1/q of its size and scaled up q times: for a big, plain texture (the
   *  street's paving), which an iPhone would otherwise hold at full size. `tile` is the texture's
   *  repeat in world units. */
  const flq = (c: string, x0: number, x1: number, zn: number, zf: number, y: number, q: number, tile: number) => {
    const n = Math.ceil((zn - zf) / SEG), L = (zn - zf) / n, w = (x1 - x0) / q, hh = (L + 1) / q;
    let o = '';
    for (let k = 0; k < n; k++) {
      const a = zn - k * L, b = a - L;
      o += `<div class="${c}"${out({ x0, x1, y0: y, y1: y, zn: a, zf: b })} style="width:${f1(w)}px;height:${f1(hh)}px;transform-origin:0 100%;transform:translate3d(${f1(x0)}px,${f1(y - hh)}px,${f1(a)}px) rotateX(90deg) scale(${q});background-size:${f1(tile / q)}px auto;background-position:0 ${f1(-(b - zf) / q)}px"></div>`;
    }
    return o;
  };
  /** A side piece: a wall running from z near to z far at x, cut into pieces. */
  const sd = (c: string, x: number, top: number, hh: number, zn: number, zf: number, inner = '') => {
    const n = inner ? 1 : Math.ceil((zn - zf) / SEG), L = (zn - zf) / n;
    let o = '';
    for (let k = 0; k < n; k++) {
      const a = zn - k * L;
      o += `<div class="${c}"${out({ x0: x, x1: x, y0: top, y1: top + hh, zn: a, zf: a - L })} style="width:${f1(L + (n > 1 ? 1 : 0))}px;height:${hh}px;transform:translate3d(${f1(x)}px,${top}px,${f1(a)}px) rotateY(90deg);background-position:${f1(-(zn - a))}px 0">${inner}</div>`;
    }
    return o;
  };
  // the street: paving from under your feet to the front of the building, wide enough for the
  // palms; past it, the sky's own ground runs on to the horizon
  h += flq('ground', -2600, 2600, 440, DZ + 2, H + 1, 4, 290);
  h += fl('carpet', -170, 170, 400, DZ, H - 0.5, 'pos');
  h += fl('spill', -420, 420, DZ + 1150, DZ, H - 1);
  // the boulevard: tall palms in a row on each side, fuller date palms behind them; photographs,
  // cut out, every other one flipped
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const z = -150 - k * 640 + (sx > 0 ? 320 : 0), hh = 1450 + r() * 420, w = (hh * 551) / 900;
      h += ph('palm' + ((k + (sx > 0 ? 1 : 0)) % 2 ? ' r' : ''), sx * (650 + r() * 70), H, z, w, hh, 2.5, '<img src="/entrance/palm-tall.webp" alt="">');
    }
    for (let k = 0; k < 3; k++) {
      const z = -900 - k * 1100 + (sx > 0 ? 500 : 0), hh = 820 + r() * 200, w = (hh * 468) / 800;
      h += ph('palm' + (k % 2 ? ' r' : ''), sx * (1050 + r() * 120), H, z, w, hh, 2, '<img src="/entrance/palm-date.webp" alt="">');
    }
  }
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const z = -480 - k * 520 + (sx > 0 ? 240 : 0) + (r() * 80 - 40);
      h += bb('crowd', sx * (475 + r() * 60), H, z, 440, 330, crowd(r), '--f:#1b1a1f');
    }
  }
  const zs: number[] = [];
  for (let z = 200; z >= -3400; z -= 450) zs.push(z);
  const paps: World['paps'] = [];
  for (const sx of [-1, 1]) {
    // the front row at the rope, the back row shooting over their heads
    if (PRESS) {
      // a photographed card: the cut-out, its flash where its own camera is (unless it is laid over
      // a silhouette, whose flash is already there)
      let hi = sx > 0 ? 1 : 0;
      const half = () => HALVES[hi++ % HALVES.length];
      const card = (c: Card, x: number, foot: number, z: number, w: number, mir: boolean) => {
        h += bb(`pap pc${mir ? ' m' : ''}`, x, foot, z, w, w * c.r, `<img src="/entrance/${c.src}.webp" alt=""><b class="fl" style="left:${f1(mir ? 100 - c.fx : c.fx)}%;top:${f1(c.fy)}%"><i></i></b>`);
        paps.push({ x, z });
      };
      // the licensed press: a group of three per spot, the two groups taking turns, every other
      // one mirrored, so no two neighbours look alike; one flash entry per photographer. Over most
      // of them a photographed half person is laid, its camera where the silhouette's camera is,
      // so the silhouette's legs carry it down to the floor: the crouching one and one standing in
      // the front line, one standing in the back row
      for (let k = 0; k < 9; k++) {
        const back = k >= 5, n = back ? k - 5 : k, gi = (k + (sx > 0 ? 1 : 0)) % PRESS.length, mir = (n + (back ? 1 : 0) + (sx > 0 ? 1 : 0)) % 2 === 1;
        const G = PRESS[gi], g = PX * (0.94 + r() * 0.12);
        const z = back ? -420 - n * 830 + (sx > 0 ? 300 : 0) + (r() * 120 - 60) : -180 - n * 700 + (sx > 0 ? 330 : 0) + (r() * 100 - 50);
        const x = sx * (back ? 345 + r() * 40 : 262 + r() * 18), u = `<use href="#lo-g${gi}${mir ? 'm' : ''}"/>`;
        const fl = G.flashes.map((f) => `<b class="fl" style="left:${f1(((mir ? G.w - f.cx : f.cx) / G.w) * 100)}%;top:${f1((f.cy / G.h) * 100)}%"><i></i></b>`).join('');
        // the photographed half people are drawn in the group's own piece, over the silhouettes
        // and under the flashes, so the flash goes off on the photo's camera; a piece of their own
        // each would cost an iPhone graphics memory for nothing
        let over = '';
        for (const j of back ? [n % 2] : [n % 2, 2]) {
          const c = half(), cm = (k + j) % 2 === 0, [cx, cy] = G.lenses[j];
          const lx = (mir ? G.w - cx : cx) * g, ly = cy * g, w = (CHEST[gi][j] * g * 1.15) / c.cw, hh = w * c.r;
          const fx = (cm ? 100 - c.fx : c.fx) / 100;
          over += `<img class="pci${cm ? ' m' : ''}" src="/entrance/${c.src}.webp" alt="" style="left:${f1(lx - fx * w)}px;top:${f1(ly - (c.fy / 100) * hh)}px;width:${f1(w)}px;height:${f1(hh)}px">`;
        }
        h += bb('pap', x, H, z, G.w * g, G.h * g, `<svg viewBox="0 0 ${G.w} ${G.h}">${u}</svg><svg class="lit" viewBox="0 0 ${G.w} ${G.h}">${u}</svg>${over}${fl}`, '--f:#0b0b0d');
        for (let j = 0; j < G.flashes.length; j++) paps.push({ x, z });
      }
      // the front row at the rope, crouched on the floor between the groups, and the one whole
      // figure standing in the line, flipped on the other side
      for (let n = 0; n < 4; n++) {
        const z = -180 - n * 700 - 350 + (sx > 0 ? 330 : 0) + (r() * 60 - 30);
        if (n === (sx > 0 ? 2 : 1)) card(WHOLE, sx * (262 + r() * 12), H - WHOLE.up, z, WHOLE.w, sx > 0);
        else {
          const c = half();
          card(c, sx * (230 + r() * 10), H, z, 72 / c.cw, (n + (sx > 0 ? 1 : 0)) % 2 === 1);
        }
      }
    } else for (let k = 0; k < 17; k++) {
      const back = k >= 9, n = back ? k - 9 : k;
      const pick = (ks: (keyof typeof POSES)[]) => ks[Math.floor(r() * ks.length)];
      const key = back ? pick(['C', 'E', 'C', 'A', 'D', 'E']) : (n + (sx > 0 ? 1 : 0)) % 2 ? 'B' : pick(['A', 'D', 'E']);
      const p = POSES[key], g = 0.92 + r() * 0.16;
      const z = back ? -340 - n * 410 + (sx > 0 ? 150 : 0) + (r() * 90 - 45) : -150 - n * 390 + (sx > 0 ? 190 : 0) + (r() * 80 - 40);
      const x = sx * (back ? 322 + r() * 70 : 238 + (n % 2) * 26 + r() * 14), u = `<use href="#lo-p${key}"/>`;
      h += bb('pap', x, H, z, p.w * g, p.h * g, `<svg viewBox="0 0 ${p.w} ${p.h}">${u}</svg><svg class="lit" viewBox="0 0 ${p.w} ${p.h}">${u}</svg><b class="fl" style="left:${p.fx}%;top:${p.fy}%"><i></i></b>`, `--f:${haze(P - z)}`);
      paps.push({ x, z });
    }
    zs.forEach((z, k) => {
      h += bb('post', sx * 205, H, z, 60, 188);
      if (k < zs.length - 1) h += sd('rope', sx * 205, H - 172, 80, z, zs[k + 1], ROPE);
    });
  }

  const street = h;
  h = '';
  // inside: the theater
  const PW = 2 * R, Bw = (W * BH) / Hh, O = 170;
  h += fl('tfloor', -R, R, DZ - 2, SZ - 30, H);
  h += fl('carpet', -170, 170, DZ - 2, SZ + 180, H - 0.5, 'pos');
  h += fl('tceil', -R, R, DZ - 2, PZ - 30, CEIL, 'pos');
  h += sd('twall', -R, CEIL, H - CEIL, DZ - 2, PZ - 30);
  h += sd('twall', R, CEIL, H - CEIL, DZ - 2, PZ - 30);
  for (const z of [-4150, -4900]) h += bb('chand', 0, -470, z, 270, 250, '<img src="/entrance/chandelier.webp" alt="">');
  for (let k = 0; k < 9; k++) {
    for (const sx of [-1, 1]) {
      const wb = R - 265;
      h += bb('seats', sx * (205 + wb / 2), H, -3900 - k * 165, wb, 260, seats(r, wb));
    }
  }
  for (let i = 0; i < 3; i++) {
    h += bb('step', 0, H - 57 * i, SZ + 180 - 60 * i, 300, 57);
    h += fl('tread', -150, 150, SZ + 180 - 60 * i, SZ + 120 - 60 * i, H - 57 * (i + 1));
  }
  h += bb('sface', 0, H, SZ, PW, H - YS);
  h += fl('sfloor', -R, R, SZ, BKZ - 20, YS, 'pos');
  h += fl('pool spot', -R, R, SZ, BKZ, YS - 0.5);
  h += fl('sceil', -R - 20, R + 20, PZ, BKZ - 20, CEIL);
  h += sd('sside', -R, CEIL, YS - CEIL, PZ, BKZ - 20);
  h += sd('sside', R, CEIL, YS - CEIL, PZ, BKZ - 20);
  h += bb('sback', 0, YS, BKZ, PW + 40, YS - CEIL);
  // the merch stand: its back wall, the framed display (the panel), a bulb sign, the counter
  h += bb('bwall', 0, YS, BZ - 3, Bw + 240, YS + 640);
  h += sd('bside', -(Bw / 2 + 120), -640, YS + 640, CZ + 20, BZ - 3);
  h += sd('bside', Bw / 2 + 120, -640, YS + 640, CZ + 20, BZ - 3);
  h += bb('bglow spot', 0, BY + BH / 2 + 90, BZ - 2, Bw + 220, BH + 180);
  h += bb('bring', 0, BY + BH / 2 + 14, BZ + 1, Bw + 28, BH + 28);
  // the display, and over it (not inside it, so the browser never has to compose the display off
  // screen) its dimmed state before the lights come up and its warm edge
  h += '<div class="panel" aria-hidden="true"></div><div class="dim pfx"></div><div class="wash pfx"></div>';
  h += bb('msign', 0, BY - BH / 2 - 20, BZ + 4, Math.min(Bw * 0.8, 340), 66, `<span>${merch}</span>`);
  h += bb('counter', 0, YS, CZ, Bw + 140, 170, '<i class="lg"></i>');
  h += fl('ctop', -(Bw + 140) / 2, (Bw + 140) / 2, CZ, CZ - 90, YS - 170);
  for (const sx of [-1, 1]) h += bb('stack', sx * (Bw / 2 + 14), YS - 170, CZ - 40, 84, 36, STACK);
  // the light rig over the stand: a truss, four lamps, their beams
  h += bb('truss', 0, -626, TZ, Math.min(PW - 420, Bw + 700), 20);
  for (const lx of [-(Bw / 2 + 280), -(Bw / 2 + 80), Bw / 2 + 80, Bw / 2 + 280]) {
    const outer = Math.abs(lx) > Bw / 2 + 100, tx = lx * (outer ? 0.3 : 0.4), ty = outer ? YS : YS - 170, fw = 120;
    const x0 = Math.min(lx - 10, tx - fw * 1.3) - 2, x1 = Math.max(lx + 10, tx + fw * 1.3) + 2, w = x1 - x0, hh = ty + 590, L = lx - x0, T = tx - x0;
    h += bb('cone', (x0 + x1) / 2, ty, TZ - 2, w, hh, `<svg viewBox="0 0 ${f1(w)} ${f1(hh)}"><polygon points="${f1(L - 10)},0 ${f1(L + 10)},0 ${f1(T + fw * 1.3)},${f1(hh)} ${f1(T - fw * 1.3)},${f1(hh)}" fill="url(#lo-beam)" opacity=".45"/><polygon points="${f1(L - 6)},0 ${f1(L + 6)},0 ${f1(T + fw)},${f1(hh)} ${f1(T - fw)},${f1(hh)}" fill="url(#lo-beam)"/></svg>`);
    h += bb('lamp', lx, -590, TZ, 30, 36);
    h += bb('lglow spot', lx, -545, TZ + 2, 90, 90);
  }
  // the proscenium, in the same white brick as the front, and velvet curtains (photographs)
  h += bb('drape', -(R - O) + 140, YS, PZ - 8, 280, YS - CEIL - 70);
  h += bb('drape r', R - O - 140, YS, PZ - 8, 280, YS - CEIL - 70);
  h += bb('valance', 0, CEIL + 190, PZ - 4, PW - 2 * O, 130);
  h += bb('pros l', -R + O / 2, YS, PZ, O, YS - CEIL);
  h += bb('pros r', R - O / 2, YS, PZ, O, YS - CEIL);
  h += bb('pros t', 0, CEIL + 70, PZ, PW - 2 * O + 2, 70);

  const inside = h;
  h = '';
  // the venue: a tall Deco front, stepped wings, a bulb-lit canopy with the marquee on its edge
  h += bb('fac', -(cw + 150) / 2, H, DZ, cw - 150, 1000);
  h += bb('fac', (cw + 150) / 2, H, DZ, cw - 150, 1000);
  h += bb('fac t', 0, H - 500, DZ, 404, 500);
  h += bb('fac wl', -(FW + cw) / 2, H, DZ, FW - cw, 780);
  h += bb('fac wr', (FW + cw) / 2, H, DZ, FW - cw, 780);
  h += bb('dframe', 0, H, DZ + 2, 404, 522);
  // the trophies: a giant one each side of the doors, on the pavement in front of the building
  for (const sx of [-1, 1]) h += bb('trophy', sx * 560, H, DZ + 150, 346, 600);
  h += bb('sconce', -268, -40, DZ + 6, 70, 160);
  h += bb('sconce', 268, -40, DZ + 6, 70, 160);
  h += `<div class="leaf l" style="transform:translate3d(-${LEAF}px,-240px,${DZ}px)"></div><div class="leaf r" style="transform:translate3d(0px,-240px,${DZ}px)"></div>`;
  h += bb('halo', 0, H + 80, DZ + 6, 1100, 920);
  h += fl('canopy', -330, 330, DZ + 300, DZ, -272);
  h += bb('canedge', 0, -252, DZ + 300, 660, 22);
  h += bb('marq', 0, -272, DZ + 302, 780, 200, '<i></i>');
  // two groups, so each can stop being drawn as a whole: the inside until the doors open, the
  // street once the camera is past them
  return { html: `<div class="grp inside">${inside}</div><div class="grp street">${street}${h}</div>`, paps };
}

/** A CSS cubic-bezier easing, as a function. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  return (p: number) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let lo = 0, hi = 1, t = p;
    for (let i = 0; i < 30; i++) {
      t = (lo + hi) / 2;
      if (at(x1, x2, t) < p) lo = t; else hi = t;
    }
    return at(y1, y2, t);
  };
}

/** The walk, in seconds: how far the camera has come, keyframe by keyframe. play.ts animates the
 *  same keyframes; this is the same curve, for timing what happens along the way. */
export const WALK = 8.6;
export const CAMERA: [number, number, [number, number, number, number]][] = [
  [0, 0, [0.45, 0.05, 0.4, 1]],
  [3.6, 2650, [0.45, 0, 0.55, 1]],
  [4.5, 2850, [0.5, 0, 0.25, 1]],
  [WALK, CE, [0, 0, 1, 1]],
];
const eases = CAMERA.map(([, , e]) => bezier(...e));
export function camAt(t: number) {
  for (let i = 0; i < CAMERA.length - 1; i++) {
    const [t0, c0] = CAMERA[i], [t1, c1] = CAMERA[i + 1];
    if (t <= t1) return c0 + (c1 - c0) * eases[i](Math.max(0, (t - t0) / (t1 - t0)));
  }
  return CE;
}

/** The rise onto the stage: from 6.3 s, 2.3 s long. */
export const LIFT: [number, number, [number, number, number, number]] = [6.3, 2.3, [0.4, 0, 0.3, 1]];
const liftEase = bezier(...LIFT[2]);
/** How far the world has dropped (the eye has risen) at t seconds. */
export const liftAt = (t: number) => -BY * liftEase((t - LIFT[0]) / LIFT[1]);

/** The step of a walk: the eye rises 5 a step, 560 ms a step, on the carpet and down the aisle. */
const STEPS: [number, number][] = [[0.25, 5], [4.7, 5]];
function bobAt(t: number) {
  for (const [from, n] of STEPS) {
    const f = (t - from) / 0.56;
    if (f > 0 && f < n) return -2.5 * (1 - Math.cos(2 * Math.PI * f));
  }
  return 0;
}

/** The camera's keyframes for play.ts: the walk and its steps in one movement, sampled 30 times a
 *  second. One animation, on the world itself: an animated element above the world (a separate
 *  bob) makes Safari draw every piece of the scene whole, far past what an iPhone allows. */
export function walkFrames(): Keyframe[] {
  const n = Math.round(WALK * 30), out: Keyframe[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * WALK;
    out.push({ offset: i / n, transform: `translate3d(0,${bobAt(t).toFixed(2)}px,${camAt(t).toFixed(1)}px)` });
  }
  return out;
}

/** A piece of the world as a box: x and y ranges, and its near and far z. */
interface Box { x0: number; x1: number; y0: number; y1: number; zn: number; zf: number }

/** The last moment of the walk at which a box is on a screen `Wu` wide (in world units), or -1.
 *  The pieces carry it (data-out) and play.ts stops drawing each one then: what has gone by does
 *  not hold memory, which is what lets an iPhone keep the whole walk. Generous by a margin. */
function lastSeen(b: Box, Wu: number) {
  const hw = Wu / 2 + 80, hh = 450 + 80, near = 10;
  // at some depth up to df, does the range [lo, hi] reach the screen's [-half, half]?
  const reach = (lo: number, hi: number, half: number, df: number) => (lo <= 0 && hi >= 0) || df >= ((lo > 0 ? lo : -hi) * P) / half;
  for (let i = Math.round(WALK * 50); i >= 0; i--) {
    const t = i / 50, c = camAt(t), ly = liftAt(t), df = P - (b.zf + c);
    if (df > near && reach(b.x0, b.x1, hw, df) && reach(b.y0 + ly, b.y1 + ly, hh, df)) return t;
  }
  return -1;
}
