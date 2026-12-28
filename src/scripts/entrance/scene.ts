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
/** Inside, front to back: the stage's top and edge, the gold arch, the light rig, the counter,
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

/** Farther things sink into the night haze: dark near, bluer far. */
function haze(d: number, near = [7, 10, 20], far = [17, 24, 44]) {
  const t = Math.min(1, Math.max(0, (d - 1500) / 3500));
  return `rgb(${near.map((c, i) => Math.round(c + (far[i] - c) * t)).join(',')})`;
}

/* ---------- the sky: drawn once, at build time ---------- */

/** The hillside sign, letter by letter, a little uneven like the real thing. */
export function sign(text: string) {
  const r = seed(3);
  return [...text].map((c) => (c === ' ' ? '<span>&nbsp;</span>' : `<span style="transform:translateY(${f1(r() * 6 - 3)}px) rotate(${f1(r() * 4 - 2)}deg)">${c}</span>`)).join('');
}

/** The brightest stars, with their four-point glint. */
export function sparks() {
  return [[12, 40], [27, 96], [44, 18], [61, 64], [88, 26], [94, 118], [5, 132], [37, 140]].map(([x, y]) => `<i class="spark" style="left:${x}%;top:${y}px"></i>`).join('');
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
  const r = seed(5), pal = ['#ffcf7a', '#ffe7b0', '#ff7eb6', '#8fdcff', '#ffa25a'];
  let s = '<defs>' + pal.map((c, i) => `<pattern id="lo-w${i}" width="5" height="6" patternUnits="userSpaceOnUse"><rect x="1.2" y="1.2" width="2" height="2.6" fill="${c}"/></pattern>`).join('') + '</defs>';
  for (const [lo, hi, col, op] of [[18, 70, '#111a3e', 0.35], [26, 124, '#070b1f', 0.85]] as const) {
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
  return `<path d="M184 950C196 700 210 420 224 134L240 134C228 420 218 700 214 950Z"/><path d="M190 900h22M194 820h22M198 740h21M202 660h20M206 580h19M210 500h18M214 420h17M218 340h16M221 260h15" stroke="rgba(120,140,190,.12)" stroke-width="3"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="226" cy="140" r="9"/><circle cx="240" cy="144" r="8"/><circle cx="232" cy="150" r="8"/>`;
}

interface Pose {
  w: number;
  h: number;
  /** Where the flash fires, in percent of the box. */
  fx: number;
  fy: number;
  body: string;
  strap: string;
  arms: string;
  /** Camera body x, y, w, h; flash head x, y; lens x, y, radius. */
  cam: number[];
}

/** Photographers: shooting at chest height (A, D in a cap), crouched (B), arms up (C). */
const POSES: Record<'A' | 'B' | 'C' | 'D', Pose> = (() => {
  const A: Pose = { w: 180, h: 320, fx: 50, fy: 13.4, body: '<path d="M62 320L64 262Q66 236 68 214L89 214L87 320Z"/><path d="M93 320L91 214L112 214Q114 236 116 262L118 320Z"/><path d="M50 228C46 184 48 144 58 126C66 112 78 107 90 107C102 107 114 112 122 126C132 144 134 184 130 228Q90 236 50 228Z"/><rect x="82" y="88" width="16" height="22"/><ellipse cx="90" cy="72" rx="19" ry="22"/><path d="M58 318h32v4H56ZM90 318h32l2 4H90Z"/>', strap: 'M66 92Q60 150 74 196', arms: 'M62 128L40 166L64 98M118 128L138 160L116 96', cam: [60, 62, 60, 36, 78, 32, 90, 82, 15] };
  return {
    A,
    B: { w: 190, h: 220, fx: 50, fy: 20.5, body: '<path d="M30 220C30 196 44 184 70 184L120 184C146 184 160 196 160 220Z"/><path d="M50 198C46 160 52 132 64 120C74 110 84 106 95 106C106 106 116 110 126 120C138 132 144 160 140 198Z"/><rect x="87" y="90" width="16" height="20"/><ellipse cx="95" cy="74" rx="18" ry="21"/>', strap: 'M70 94Q62 140 80 176', arms: 'M66 124L46 154L70 96M124 124L142 150L120 94', cam: [66, 64, 58, 34, 83, 34, 95, 82, 14] },
    C: { w: 180, h: 360, fx: 50, fy: 4.7, body: '<path d="M62 360L64 302Q66 276 68 256L89 256L87 360Z"/><path d="M93 360L91 256L112 256Q114 276 116 302L118 360Z"/><path d="M50 270C46 226 48 186 58 168C66 154 78 149 90 149C102 149 114 154 122 168C132 186 134 226 130 270Q90 278 50 270Z"/><rect x="82" y="130" width="16" height="22"/><ellipse cx="90" cy="114" rx="19" ry="22"/>', strap: 'M66 64Q56 160 72 230', arms: 'M62 170L42 118L70 62M118 170L138 118L110 62', cam: [58, 34, 64, 36, 78, 6, 90, 52, 15] },
    D: { ...A, body: A.body + '<path d="M68 62Q70 44 90 42Q110 44 112 62Z"/><path d="M104 56L134 62L104 64Z"/>', cam: [60, 64, 60, 36, 74, 34, 90, 84, 15] },
  };
})();

/** A photographer: a rim-lit edge first, then the dark shape, arms, a camera strap, then the camera. */
function photographer(p: Pose) {
  const [x, y, w, h, fx, fy, lx, ly, lr] = p.cam;
  const gear = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><rect x="${fx}" y="${fy}" width="24" height="22" rx="3"/><rect x="${fx + 8}" y="${fy + 22}" width="8" height="${y - fy - 22}"/>`;
  return `<g stroke="rgba(255,206,150,.3)" stroke-width="5" stroke-linejoin="round">${p.body}${gear}<path d="${p.arms}" fill="none" stroke-width="22" stroke-linecap="round"/></g>${p.body}<path d="${p.strap}" fill="none" stroke="rgba(160,170,200,.18)" stroke-width="2"/><path d="${p.arms}" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>${gear}<rect x="${fx + 3}" y="${fy + 3}" width="18" height="11" rx="2" fill="#4c577e"/><circle cx="${lx}" cy="${ly}" r="${lr}" fill="#151c36"/><circle cx="${lx}" cy="${ly}" r="${lr - 2}" fill="none" stroke="#5a668f" stroke-width="1.2"/><circle cx="${lx}" cy="${ly}" r="${f1(lr * 0.52)}" fill="#04060c"/><circle cx="${lx - 4}" cy="${ly - 4}" r="2.6" fill="#8aa0d6"/>`;
}

/** The drawings the world reuses (photographers, the palm) and the shared gradients, in one
 *  hidden SVG on the page. */
export function sprite() {
  const symbols = (Object.keys(POSES) as (keyof typeof POSES)[]).map((k) => `<symbol id="lo-p${k}" viewBox="0 0 ${POSES[k].w} ${POSES[k].h}">${photographer(POSES[k])}</symbol>`).join('');
  return `${symbols}<symbol id="lo-palm" viewBox="0 0 420 950">${palm()}</symbol><defs>
<linearGradient id="lo-fo" x1="0" y1="0" x2="46" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="#45050f"/><stop offset=".35" stop-color="#ad162c"/><stop offset=".5" stop-color="#d0283e"/><stop offset=".72" stop-color="#860d1d"/><stop offset="1" stop-color="#45050f"/></linearGradient>
<linearGradient id="lo-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
<linearGradient id="lo-gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e29a"/><stop offset=".5" stop-color="#d4a443"/><stop offset="1" stop-color="#8a6420"/></linearGradient>
<linearGradient id="lo-pr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26080e"/><stop offset=".6" stop-color="#3f101a"/><stop offset="1" stop-color="#20070c"/></linearGradient>
<linearGradient id="lo-velv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c1020"/><stop offset=".25" stop-color="#560a15"/><stop offset="1" stop-color="#2a040a"/></linearGradient>
<linearGradient id="lo-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3dc" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7c0" stop-opacity=".04"/></linearGradient>
</defs>`;
}

/** A row of the crowd behind the press: full-height adults on the same floor, a few phones up. */
function crowd(r: Rand) {
  let s = '', ph = '';
  for (let i = 0; i < 8; i++) {
    const x = Math.round(24 + i * 54 + r() * 12), k = 0.92 + r() * 0.14, hr = Math.round(18 * k);
    const top = Math.round(330 - (268 + r() * 34)), hy = top + hr, sy = hy + hr + 9, w = Math.round(31 * k);
    s += `<circle cx="${x}" cy="${hy}" r="${hr}"/><rect x="${x - 7}" y="${hy + hr - 4}" width="14" height="14"/>`;
    s += `<path d="M${x - w} ${sy + 16}Q${x - w - 2} ${sy} ${x - 14} ${sy - 2}L${x + 14} ${sy - 2}Q${x + w + 2} ${sy} ${x + w} ${sy + 16}L${x + w - 4} ${sy + 118}L${x + 19} 330L${x - 19} 330L${x - w + 4} ${sy + 118}Z"/>`;
    if (r() < 0.38) {
      const side = r() < 0.5 ? -1 : 1, px = x + side * 16, py = Math.round(top - 26 - r() * 18);
      s += `<path d="M${x + side * 22} ${sy + 8}L${px} ${py + 20}" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>`;
      ph += `<rect x="${px - 11}" y="${py - 13}" width="22" height="32" rx="4" fill="#dfeaff" opacity=".2"/><rect x="${px - 6}" y="${py - 8}" width="12" height="21" rx="2" fill="#eaf2ff"/>`;
    }
  }
  return `<svg viewBox="0 0 440 330"><g stroke="rgba(255,206,150,.1)" stroke-width="3">${s}</g>${s}${ph}</svg>`;
}

/** A row of theater seats seen from behind, most of them taken. */
function seats(r: Rand, wb: number) {
  const n = Math.max(3, Math.floor(wb / 96)), pw = wb / n;
  let a = '', b = '', e = '', ph = '';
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
    b += `<path d="M${f1(x0)} 260V110Q${f1(x0)} 92 ${f1(x0 + 16)} 92H${f1(x1 - 16)}Q${f1(x1)} 92 ${f1(x1)} 110V260Z"/>`;
    e += `M${f1(x0)} 112Q${f1(x0)} 93 ${f1(x0 + 16)} 93H${f1(x1 - 16)}Q${f1(x1)} 93 ${f1(x1)} 112`;
  }
  return `<svg viewBox="0 0 ${f1(wb)} 260"><g fill="#0c090e" stroke="rgba(255,206,160,.2)" stroke-width="2.5">${a}</g>${ph}<g fill="url(#lo-velv)">${b}</g><path d="${e}" fill="none" stroke="rgba(255,160,140,.38)" stroke-width="2"/></svg>`;
}

/** A chandelier: two gold rings, strings of crystals, candle bulbs. */
function chandelier() {
  const ring = (cy: number, rx: number, ry: number, n: number) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      const x = 110 + rx * Math.cos(a), y = cy + ry * Math.sin(a), nx = 110 + rx * Math.cos(b), ny = cy + ry * Math.sin(b);
      o += `<path d="M${f1(x)} ${f1(y)}Q${f1((x + nx) / 2)} ${f1((y + ny) / 2 + 16)} ${f1(nx)} ${f1(ny)}M${f1(x)} ${f1(y)}v24"/>`;
    }
    return o;
  };
  let s = '<svg viewBox="0 0 220 190" style="overflow:visible"><path d="M110 0V46" stroke="#8a6a2a" stroke-width="3"/>';
  s += '<g fill="none" stroke="#fff6dc" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 6" opacity=".9">' + ring(74, 52, 10, 8) + ring(116, 92, 16, 12) + '</g>';
  s += '<g fill="none" stroke="#d9ad4f" stroke-width="3"><ellipse cx="110" cy="74" rx="52" ry="10"/><ellipse cx="110" cy="116" rx="92" ry="16"/><path d="M110 46L62 74M110 46L158 74M110 74L30 116M110 74L190 116"/></g>';
  for (const [cy, rx, ry, n] of [[74, 52, 10, 8], [116, 92, 16, 12]]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = 110 + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      s += `<circle cx="${f1(x)}" cy="${f1(y - 7)}" r="9" fill="rgba(255,222,160,.3)"/><circle cx="${f1(x)}" cy="${f1(y - 7)}" r="3.5" fill="#fff6d6"/>`;
    }
  }
  return s + '<path d="M84 120Q110 172 136 120Z" fill="#c99a3c"/><circle cx="110" cy="166" r="5" fill="#e8c062"/></svg>';
}

/** The gold arch around the stage: a dark red wall with an arched opening, pilasters, gold trim. */
function arch(w: number, hh: number, o: number) {
  const at = 70, as = 200;
  const inner = `M${o} ${hh}V${as}Q${o} ${at} ${f1(w / 2)} ${at}Q${f1(w - o)} ${at} ${f1(w - o)} ${as}V${hh}`;
  const outer = `M${o - 36} ${hh}V${as - 10}Q${o - 36} ${at - 36} ${f1(w / 2)} ${at - 36}Q${f1(w - o + 36)} ${at - 36} ${f1(w - o + 36)} ${as - 10}V${hh}`;
  let p = `<svg viewBox="0 0 ${f1(w)} ${hh}"><path fill="url(#lo-pr)" fill-rule="evenodd" d="M0 0H${f1(w)}V${hh}H0Z${inner}Z"/>`;
  for (const x of [o - 120, w - o + 50]) {
    p += `<rect x="${f1(x)}" y="${as + 10}" width="70" height="${hh - as - 10}" fill="#4a1320"/><rect x="${f1(x - 6)}" y="${as}" width="82" height="16" fill="#d9ad4f"/><rect x="${f1(x - 6)}" y="${hh - 20}" width="82" height="20" fill="#b88a2c"/><path d="M${f1(x + 12)} ${as + 30}V${hh - 30}M${f1(x + 35)} ${as + 30}V${hh - 30}M${f1(x + 58)} ${as + 30}V${hh - 30}" stroke="rgba(214,172,84,.45)" stroke-width="3"/>`;
  }
  p += `<path d="${outer}" fill="none" stroke="#c99a3c" stroke-width="4"/><path d="${inner}" fill="none" stroke="#5a3d0e" stroke-width="34"/><path d="${inner}" fill="none" stroke="url(#lo-gd)" stroke-width="24"/><path d="${inner}" fill="none" stroke="#fff1bd" stroke-opacity=".5" stroke-width="2" transform="translate(0 -6)"/>`;
  return p + `<path d="M${f1(w / 2 - 40)} ${at - 30}h80l-14 44h-52z" fill="#d9ad4f"/></svg>`;
}

/** A red velvet curtain, tied back with a gold cord and tassel. */
function drape(dw: number, dh: number) {
  const edge = `C${dw * 0.86} ${f1(dh * 0.24)} ${dw * 0.56} ${f1(dh * 0.42)} ${dw * 0.4} ${f1(dh * 0.56)}C${dw * 0.58} ${f1(dh * 0.7)} ${dw * 0.84} ${f1(dh * 0.88)} ${dw * 0.96} ${dh}`;
  const d = `M0 0H${dw}${edge}H0Z`;
  return `<svg viewBox="0 0 ${dw} ${dh}"><path d="${d}" fill="url(#lo-fo)"/><path d="${d}" fill="url(#lo-shade)"/><path d="M${dw} 0${edge}" fill="none" stroke="rgba(255,140,150,.4)" stroke-width="3"/><path d="M0 ${f1(dh * 0.54)}Q${dw * 0.22} ${f1(dh * 0.585)} ${dw * 0.42} ${f1(dh * 0.56)}" fill="none" stroke="#d9ad4f" stroke-width="8"/><circle cx="${dw * 0.42}" cy="${f1(dh * 0.56)}" r="10" fill="#efc96a"/><path d="M${dw * 0.42 - 7} ${f1(dh * 0.57)}h14l5 46h-24z" fill="#c9962f"/></svg>`;
}

/** The scalloped curtain across the top of the stage, with gold fringe. */
function valance(vw: number) {
  const n = Math.max(3, Math.round(vw / 170)), sw = vw / n;
  let d = `M0 0H${f1(vw)}V70`, fr = 'M0 70';
  for (let i = n - 1; i >= 0; i--) d += `Q${f1((i + 0.5) * sw)} 150 ${f1(i * sw)} 70`;
  for (let i = 0; i < n; i++) fr += `Q${f1((i + 0.5) * sw)} 150 ${f1((i + 1) * sw)} 70`;
  return `<svg viewBox="0 0 ${f1(vw)} 130"><path d="${d}Z" fill="url(#lo-fo)"/><path d="${d}Z" fill="url(#lo-shade)"/><path d="${fr}" fill="none" stroke="#d9ad4f" stroke-width="7" stroke-dasharray="2 3"/><path d="M0 10H${f1(vw)}" stroke="#d9ad4f" stroke-width="5"/></svg>`;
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
 * doors. Inside: a theater, seats both sides of the aisle, steps up to a stage behind a gold arch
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
  h += fl('carpet', -170, 170, 400, DZ, H - 0.5);
  h += fl('spill', -420, 420, DZ + 1150, DZ, H - 1);
  for (const [x, z, ph, m] of [[-760, -150, 840, 0], [760, -150, 840, 1], [-1000, -1300, 1000, 0], [1080, -1700, 1000, 1], [-950, -2600, 1000, 0], [1180, -3000, 1050, 1], [-1520, -3520, 1000, 0], [1560, -3520, 1000, 1]]) {
    h += bb('palm' + (m ? ' r' : ''), x, H, z, (ph * 420) / 950, ph, '<svg viewBox="0 0 420 950"><use href="#lo-palm"/></svg>', `--f:${haze(P - z, [2, 4, 10], [16, 24, 50])}`);
  }
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const z = -480 - k * 520 + (sx > 0 ? 240 : 0) + (r() * 80 - 40);
      h += bb('crowd', sx * (475 + r() * 60), H, z, 440, 330, crowd(r), `--f:${haze(P - z, [6, 9, 18])}`);
    }
  }
  const zs: number[] = [];
  for (let z = 200; z >= -3400; z -= 450) zs.push(z);
  const paps: World['paps'] = [];
  for (const sx of [-1, 1]) {
    // the front row at the rope, the back row shooting over their heads
    for (let k = 0; k < 17; k++) {
      const back = k >= 9, n = back ? k - 9 : k;
      const key = back ? (r() < 0.55 ? 'C' : r() < 0.5 ? 'D' : 'A') : (n + (sx > 0 ? 1 : 0)) % 2 ? 'B' : r() < 0.4 ? 'D' : 'A';
      const p = POSES[key], g = 0.92 + r() * 0.16;
      const z = back ? -340 - n * 410 + (sx > 0 ? 150 : 0) + (r() * 90 - 45) : -150 - n * 390 + (sx > 0 ? 190 : 0) + (r() * 80 - 40);
      const x = sx * (back ? 322 + r() * 70 : 238 + (n % 2) * 26 + r() * 14), u = `<use href="#lo-p${key}"/>`;
      h += bb('pap', x, H, z, p.w * g, p.h * g, `<svg viewBox="0 0 ${p.w} ${p.h}">${u}</svg><svg class="lit" viewBox="0 0 ${p.w} ${p.h}">${u}</svg><b class="fl" style="left:${p.fx}%;top:${p.fy}%"><i></i></b>`, `--f:${haze(P - z)}`);
      paps.push({ x, z });
    }
    zs.forEach((z, k) => {
      h += bb('post', sx * 205, H, z, 14, 175, '<i></i><b></b>');
      if (k < zs.length - 1) h += sd('rope', sx * 205, H - 172, 80, z, zs[k + 1], ROPE);
    });
  }

  const street = h;
  h = '';
  // inside: the theater
  const PW = 2 * R, Bw = (W * BH) / Hh, O = 170;
  h += fl('tfloor', -R, R, DZ - 2, SZ - 30, H);
  h += fl('carpet', -170, 170, DZ - 2, SZ + 180, H - 0.5);
  h += fl('tceil', -R, R, DZ - 2, PZ - 30, CEIL, 'pos');
  h += sd('twall', -R, CEIL, H - CEIL, DZ - 2, PZ - 30);
  h += sd('twall', R, CEIL, H - CEIL, DZ - 2, PZ - 30);
  const chand = chandelier();
  for (const z of [-4150, -4900]) h += bb('chand', 0, -540, z, 220, 190, chand);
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
  h += fl('sfloor', -R, R, SZ, BKZ - 20, YS);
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
  // the gold arch and the curtains
  h += bb('drape', -(R - O) + 140, YS, PZ - 8, 280, YS - CEIL - 70, drape(280, YS - CEIL - 70));
  h += bb('drape r', R - O - 140, YS, PZ - 8, 280, YS - CEIL - 70, drape(280, YS - CEIL - 70));
  h += bb('valance', 0, CEIL + 190, PZ - 4, PW - 2 * O, 130, valance(PW - 2 * O));
  h += bb('arch', 0, YS, PZ, PW, YS - CEIL, arch(PW, YS - CEIL, O));

  const inside = h;
  h = '';
  // the venue: a tall Deco front, stepped wings, a bulb-lit canopy with the marquee on its edge
  h += bb('fac', -(cw + 150) / 2, H, DZ, cw - 150, 1000);
  h += bb('fac', (cw + 150) / 2, H, DZ, cw - 150, 1000);
  h += bb('fac t', 0, H - 500, DZ, 300, 500);
  h += bb('fac wl', -(FW + cw) / 2, H, DZ, FW - cw, 780);
  h += bb('fac wr', (FW + cw) / 2, H, DZ, FW - cw, 780);
  h += bb('dframe', 0, H, DZ + 2, 344, 522);
  h += bb('sconce', -238, -40, DZ + 6, 70, 160);
  h += bb('sconce', 238, -40, DZ + 6, 70, 160);
  h += `<div class="leaf l" style="transform:translate3d(-150px,-240px,${DZ}px)"></div><div class="leaf r" style="transform:translate3d(0px,-240px,${DZ}px)"></div>`;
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
