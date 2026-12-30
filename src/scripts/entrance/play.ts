// The entrance's behaviour: build the 3D world for this screen, keep the press flashing for a
// moment, then walk the carpet by itself, no tap needed: through the doors, down the aisle, up onto
// the stage and into the merch stand's display, which is the page's own first screen. Then it hands
// the page over. The song waits for a tap on its disc in the corner (tune.ts).
//
// Every motion is a Web Animation on transform or opacity, filled both ways, so any moment can be
// held for checking: /?entrance&t=4.6 holds the walk at 4.6 seconds.
//
// Smoothness: what cannot be seen is not drawn. The theater stays hidden behind the closed doors
// until they open, the street and the sky stop being drawn once the camera is past the doors, and
// the photographers' flashes are fired as the walk reaches them, never all set up at once.

import { BH, BY, BZ, DZ, LEAF, LIFT, P, WALK, buildWorld, camAt, seed, walkFrames } from './scene';
import { initTune } from './tune';

const KEY = 'lo-entered';
/** The opening frame is held at least this long, the press flashing, before the walk starts. */
const HOLD = 1300;
/** After that, the walk waits for the page to finish loading at most this long. */
const CAP = 1500;

export function initEntrance() {
  const root = document.documentElement;
  const found = document.getElementById('intro');
  if (!found || !root.classList.contains('intro')) return;
  const intro: HTMLElement = found;

  const q = <T extends Element = HTMLElement>(s: string) => intro.querySelector<T>(s)!;
  const world = q('.world'), lift = q('.lift'), sky = q('.sky'), sf = q('.sf');
  const skip = q<HTMLButtonElement>('#lo-skip');
  const merch = intro.dataset.merch ?? '';
  let paps: { x: number; z: number }[] = [], flashes: HTMLElement[] = [], lits: (Element | null)[] = [];
  let playing = false, over = false, idleT = 0, rz = 0, raf = 0;

  // the page underneath cannot be reached while the entrance is up
  const page = [...document.body.children].filter((el): el is HTMLElement => el !== intro && el instanceof HTMLElement && el.tagName !== 'SCRIPT' && !el.matches('[data-tune]'));
  page.forEach((el) => (el.inert = true));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const size = () => ({ W: intro.clientWidth || innerWidth, Hh: intro.clientHeight || innerHeight });

  // Safari draws every piece of the scene at its own size, whatever size it shows at, and an
  // iPhone draws at three times that: the whole walk at full size held over a gigabyte, and Safari
  // gave up. So the frame is built at k of its size (CSS zoom, --k) and shown 1/k times larger:
  // the same picture, drawn at about 1.25 device pixels per pixel on any screen, a sixth of the
  // memory on a phone (the photo collage needs the room; 1.5 was too much for it). The display at the end is drawn at full size (placePanel), so the hand-over
  // to the page stays sharp. Text is the exception: Safari does not zoom font sizes (Chrome does),
  // so the two signs in the scene are set back to full size (--ik) and scaled down by transform,
  // the same in every browser. The early script in Entrance.astro sets --k the same way.
  let k = 1;

  function fit() {
    const { W, Hh } = size(), s = Hh / 900, w = W / s, r = seed(9);
    k = Math.min(1, Math.max(0.4, 1.25 / (devicePixelRatio || 1)));
    root.style.setProperty('--s', String(s));
    root.style.setProperty('--W', String(w));
    root.style.setProperty('--k', String(k));
    root.style.setProperty('--ik', String(1 / k));
    // a drawn sky has stars; the photographed one has its own
    const stars = intro.querySelector<HTMLElement>('.stars');
    if (stars) {
      let b = '';
      for (let i = 0; i < Math.round(w / 8); i++) b += `${(r() * w).toFixed(0)}px ${(r() * 210).toFixed(0)}px 0 ${r() < 0.12 ? 1 : 0}px rgba(255,255,255,${(0.3 + r() * 0.6).toFixed(2)}),`;
      stars.style.boxShadow = b.slice(0, -1);
    }
  }

  function build() {
    const { W, Hh } = size();
    const made = buildWorld(W, Hh, merch);
    world.innerHTML = made.html;
    paps = made.paps;
    flashes = [...world.querySelectorAll<HTMLElement>('.fl')];
    // each flash lights the drawing it belongs to (a press group has several flashes, one drawing)
    // (a photographed one has no drawing to light: its place stays empty, so the two lists keep step)
    lits = flashes.map((f) => f.parentElement?.querySelector('.lit') ?? null);
    // the display on the stand is the page's own first screen: the masthead and the wall
    const panel = world.querySelector<HTMLElement>('.panel')!;
    const mast = document.querySelector('.mast')?.cloneNode(true) as HTMLElement | undefined;
    const wall = document.querySelector('[data-wall]')?.cloneNode(true) as HTMLElement | undefined;
    // a copy, not the wall: no ids, and nothing that marks it as the wall or for the price refresh
    wall?.removeAttribute('data-wall');
    const marks = ['id', 'data-live', 'data-live-price', 'data-tune-slot', 'data-tune-spot'];
    for (const el of [mast, wall]) el?.querySelectorAll(marks.map((k) => `[${k}]`).join()).forEach((n) => marks.forEach((k) => n.removeAttribute(k)));
    mast?.querySelector('.bag')?.remove();
    panel.inert = true;
    panel.prepend(...[mast, wall].filter((el): el is HTMLElement => !!el));
    placePanel();
    // behind the closed doors, the theater is not drawn until they open
    q('.inside').style.visibility = 'hidden';
    intro.classList.add('built');
  }

  // when the camera stops, the display is exactly one screen of the page
  function placePanel() {
    const { W, Hh } = size();
    // the display: back to full size inside the zoomed frame (zoom 1/k), so it is drawn as sharp
    // as the page, and placed in the frame's zoomed units. Its dim and its warm edge over it are
    // only gradients: they stay zoomed, placed in world units.
    world.querySelectorAll<HTMLElement>('.panel, .pfx').forEach((p, i) => {
      const z = p.classList.contains('panel') ? k : 1;
      p.style.setProperty('zoom', z === 1 ? '' : String(1 / k));
      p.style.width = `${W}px`;
      p.style.height = `${Hh}px`;
      p.style.transform = `translate3d(${-W / 2}px,${z * BY - Hh / 2}px,${z * (BZ + i * 0.5)}px) scale(${(z * BH) / Hh})`;
    });
  }

  // a flash: the starburst, the photographer lit for an instant, and on close ones the whole frame
  function flash(i: number, delay: number, a: number) {
    flashes[i]?.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.1 }, { opacity: 0, transform: 'scale(1)' }], { duration: 460, delay, easing: 'ease-out' });
    lits[i]?.animate([{ opacity: 0 }, { opacity: 0.32, offset: 0.08 }, { opacity: 0 }], { duration: 300, delay, easing: 'ease-out' });
    if (a > 0.01) sf.animate([{ opacity: 0 }, { opacity: Math.min(a, 0.24), offset: 0.12 }, { opacity: 0 }], { duration: 320, delay, easing: 'ease-out' });
  }

  // while it waits: the far end of the carpet keeps flashing
  function idle() {
    if (playing || over) return;
    const far = paps.map((p, i) => [p, i] as const).filter(([p]) => P - p.z > 1100);
    if (far.length) {
      for (let k = Math.random() < 0.35 ? 2 : 1; k > 0; k--) {
        const i = far[Math.floor(Math.random() * far.length)][1];
        flash(i, k * 90, 0);
        if (Math.random() < 0.3) flash(i, k * 90 + 160, 0);
      }
    }
    idleT = window.setTimeout(idle, 180 + Math.random() * 380);
  }

  // The walk starts by itself, once the opening frame has been seen for a moment (HOLD), the type
  // is in and the page has finished loading (its photos, the music's player), or CAP after that at
  // the latest, so it never competes with the page for the first second. A page opened in a
  // background tab waits until it is looked at: the walk would otherwise run unseen.
  async function ready() {
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const loaded = () => document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((r) => addEventListener('load', () => r(), { once: true }));
    const seen = () => document.visibilityState === 'visible' ? Promise.resolve() : new Promise<void>((r) => {
      const on = () => { if (document.visibilityState === 'visible') { removeEventListener('visibilitychange', on); r(); } };
      addEventListener('visibilitychange', on);
    });
    await Promise.all([document.fonts?.ready, wait(HOLD)]);
    await Promise.race([loaded(), wait(CAP)]);
    await seen();
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  }

  function play() {
    if (playing || over) return;
    playing = true;
    tune?.walk();
    clearTimeout(idleT);
    intro.classList.add('on');
    const o = (duration: number, delay = 0, easing = 'linear'): KeyframeAnimationOptions => ({ duration, delay, easing, fill: 'both' });
    // the walk: up the carpet, a pause while the doors open, then down the aisle to the stand
    const walk = world.animate(walkFrames(), o(WALK * 1000));
    // up the steps and onto the stage, level with the display
    lift.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-BY}px)` }], o(LIFT[1] * 1000, LIFT[0] * 1000, `cubic-bezier(${LIFT[2].join(',')})`));
    const [L, R] = world.querySelectorAll<HTMLElement>('.leaf');
    L.animate([{ transform: `translate3d(-${LEAF}px,-240px,${DZ}px) rotateY(0deg)` }, { transform: `translate3d(-${LEAF}px,-240px,${DZ}px) rotateY(100deg)` }], o(1400, 3400, 'cubic-bezier(.6,0,.2,1)'));
    R.animate([{ transform: `translate3d(0px,-240px,${DZ}px) rotateY(0deg)` }, { transform: `translate3d(0px,-240px,${DZ}px) rotateY(-100deg)` }], o(1400, 3400, 'cubic-bezier(.6,0,.2,1)'));
    // what is drawn when: the theater from the moment the doors open; the sky until the front of
    // the building covers it; the street until the camera is through the doors
    const when = (v: number) => { let t = 0; while (t < WALK && camAt(t) < v) t += 0.01; return t * 1000; };
    const show = (el: HTMLElement, at: number, on: boolean) => el.animate([{ visibility: on ? 'hidden' : 'visible' }, { visibility: on ? 'visible' : 'hidden' }], o(1, at));
    // and each piece stops being drawn once it has gone by for good
    world.querySelectorAll<HTMLElement>('[data-out]').forEach((el) => show(el, Number(el.dataset.out) * 1000, false));
    q('.inside').style.visibility = '';
    show(q('.inside'), 3350, true);
    show(sky, when(4300), false);
    show(q('.street'), when(P - DZ + 40), false);
    q('.halo').animate([{ opacity: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], o(2500, 3350));
    q('.spill').animate([{ opacity: 0 }, { opacity: 1 }], o(1200, 3450));
    // the stage lights hit the stand as you come in; the beams fade as the display fills the screen
    world.querySelectorAll('.spot').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], o(450, 5600, 'ease-out')));
    q('.dim').animate([{ opacity: 0.62 }, { opacity: 0 }], o(450, 5600, 'ease-out'));
    world.querySelectorAll('.cone').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.155 }, { opacity: 1, offset: 0.79 }, { opacity: 0 }], o(2900, 5600)));
    q('.wash').animate([{ opacity: 1 }, { opacity: 0 }], o(400, 8200));
    q('.vig').animate([{ opacity: 1 }, { opacity: 0 }], o(700, 7900));
    q('.grain').animate([{ opacity: 0.07 }, { opacity: 0 }], o(700, 7900));
    skip.animate([{ opacity: 1 }, { opacity: 0 }], o(400, 8000));
    // the song's disc leaves its corner before the display's guest-list ribbon arrives there, to
    // come back in the masthead
    // (from whatever it shows: it shows only once the music has loaded)
    q('.sound').animate([{ opacity: 0 }], o(400, 6800));
    intro.animate([], o(1, 6800)).onfinish = () => tune?.away();
    sky.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }], o(5000, 0, 'ease-in'));
    // the press: each photographer fires two to four times while they are in range
    const r = seed(11), shots: { t: number; i: number; a: number }[] = [];
    paps.forEach((p, i) => {
      const ts: number[] = [];
      for (let t = 0.2; t < 4.4; t += 0.05) {
        const d = P - (p.z + camAt(t));
        if (d < 2800 && d > 650) ts.push(t);
      }
      if (!ts.length) return;
      for (let k = 0, n = 2 + Math.floor(r() * 3); k < n; k++) {
        const t = ts[Math.floor(r() * ts.length)], d = P - (p.z + camAt(t));
        shots.push({ t, i, a: d < 1500 ? (0.22 * (1500 - d)) / 850 : 0 });
      }
    });
    shots.sort((x, y) => x.t - y.t);
    // one loop fires the flashes as the walk reaches them, and stops after the last one
    let next = 0;
    const step = () => {
      if (over) return;
      const t = Number(walk.currentTime ?? 0) / 1000;
      for (; next < shots.length && shots[next].t <= t; next++) {
        if (t - shots[next].t < 0.1) flash(shots[next].i, 0, shots[next].a);
      }
      if (next < shots.length && walk.playState === 'running') raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    intro.animate([{ opacity: 1 }, { opacity: 0 }], o(600, 8750)).onfinish = done;
    // the song's place in the masthead arrives with the page, as the entrance fades
    intro.animate([], o(1, 8750)).onfinish = () => tune?.dock();
  }

  // the page is handed over: it can scroll, be reached and be tabbed through
  function done() {
    if (over) return;
    over = true;
    playing = false;
    clearTimeout(idleT);
    cancelAnimationFrame(raf);
    try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode: it plays again next time */ }
    root.classList.remove('intro', 'locked');
    page.forEach((el) => (el.inert = false));
    tune?.dock();
    intro.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    world.innerHTML = '';
    if (new URLSearchParams(location.search).has('entrance')) history.replaceState(history.state, '', location.pathname + location.hash);
    if (intro.contains(document.activeElement)) document.getElementById('main')?.focus({ preventScroll: true });
    removeEventListener('resize', onResize);
    removeEventListener('keydown', onKey);
  }

  // Skip: a short fade, then the page
  function leave() {
    if (over) return;
    clearTimeout(idleT);
    intro.getAnimations().forEach((a) => a.cancel());
    intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' }).onfinish = done;
    tune?.dock();
  }

  const onResize = () => {
    fit();
    placePanel();
    if (!playing) {
      clearTimeout(rz);
      // the walk may have started meanwhile (it starts by itself): then the world stays as built
      rz = window.setTimeout(() => { if (!playing) build(); }, 150);
    }
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(); };

  const T = new URLSearchParams(location.search).get('t');
  fit();
  build();
  // the soundtrack: it loads now, and plays on a tap on its disc during the walk
  const tune = T === null ? initTune() : null;
  skip.addEventListener('click', leave);
  addEventListener('resize', onResize);
  addEventListener('keydown', onKey);

  // for checking frames: /?entrance&t=seconds holds the walk there (and leaves the music out)
  if (T !== null && !Number.isNaN(Number(T))) {
    play();
    intro.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = Number(T) * 1000; });
    cancelAnimationFrame(raf);
  } else {
    idle();
    ready().then(play);
  }
}
