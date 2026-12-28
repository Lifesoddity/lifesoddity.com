// The entrance's behaviour: build the 3D world for this screen, keep the press flashing while it
// waits, and on ENTER walk the carpet, through the doors, down the aisle, up onto the stage and
// into the merch stand's display, which is the page's own first screen. Then it hands the page over.
//
// Every motion is a Web Animation on transform or opacity, filled both ways, so any moment can be
// held for checking: /?entrance&t=4.6 holds the walk at 4.6 seconds.
//
// Smoothness: what cannot be seen is not drawn. The theater stays hidden behind the closed doors
// until they open, the street and the sky stop being drawn once the camera is past the doors, and
// the photographers' flashes are fired as the walk reaches them, never all set up at once.

import { BH, BY, BZ, CAMERA, DZ, LIFT, P, WALK, buildWorld, camAt, seed } from './scene';

const KEY = 'lo-entered';

export function initEntrance() {
  const root = document.documentElement;
  const found = document.getElementById('intro');
  if (!found || !root.classList.contains('intro')) return;
  const intro: HTMLElement = found;

  const q = <T extends Element = HTMLElement>(s: string) => intro.querySelector<T>(s)!;
  const world = q('.world'), bob = q('.bob'), lift = q('.lift'), sky = q('.sky'), sf = q('.sf');
  const enter = q<HTMLButtonElement>('#lo-enter'), skip = q<HTMLButtonElement>('#lo-skip');
  const merch = intro.dataset.merch ?? '';
  let paps: { x: number; z: number }[] = [], flashes: HTMLElement[] = [], lits: Element[] = [];
  let playing = false, over = false, idleT = 0, rz = 0, raf = 0;

  // the page underneath cannot be reached while the entrance is up
  const page = [...document.body.children].filter((el): el is HTMLElement => el !== intro && el instanceof HTMLElement && el.tagName !== 'SCRIPT');
  page.forEach((el) => (el.inert = true));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const size = () => ({ W: intro.clientWidth || innerWidth, Hh: intro.clientHeight || innerHeight });

  function fit() {
    const { W, Hh } = size(), s = Hh / 900, w = W / s, r = seed(9);
    root.style.setProperty('--s', String(s));
    root.style.setProperty('--W', String(w));
    let b = '';
    for (let i = 0; i < Math.round(w / 8); i++) b += `${(r() * w).toFixed(0)}px ${(r() * 210).toFixed(0)}px 0 ${r() < 0.12 ? 1 : 0}px rgba(255,255,255,${(0.3 + r() * 0.6).toFixed(2)}),`;
    q('.stars').style.boxShadow = b.slice(0, -1);
  }

  function build() {
    const { W, Hh } = size();
    const made = buildWorld(W, Hh, merch);
    world.innerHTML = made.html;
    paps = made.paps;
    flashes = [...world.querySelectorAll<HTMLElement>('.fl')];
    lits = [...world.querySelectorAll('.lit')];
    // the display on the stand is the page's own first screen: the masthead and the wall
    const panel = world.querySelector<HTMLElement>('.panel')!;
    const mast = document.querySelector('.mast')?.cloneNode(true) as HTMLElement | undefined;
    const wall = document.querySelector('[data-wall]')?.cloneNode(true) as HTMLElement | undefined;
    // a copy, not the wall: no ids, and nothing that marks it as the wall or for the price refresh
    wall?.removeAttribute('data-wall');
    for (const el of [mast, wall]) el?.querySelectorAll('[id], [data-live], [data-live-price]').forEach((n) => ['id', 'data-live', 'data-live-price'].forEach((k) => n.removeAttribute(k)));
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
    world.querySelectorAll<HTMLElement>('.panel, .pfx').forEach((p, i) => {
      p.style.width = `${W}px`;
      p.style.height = `${Hh}px`;
      p.style.transform = `translate3d(${-W / 2}px,${BY - Hh / 2}px,${BZ + i * 0.5}px) scale(${BH / Hh})`;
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

  function play() {
    if (playing || over) return;
    playing = true;
    clearTimeout(idleT);
    intro.classList.add('on');
    skip.focus({ preventScroll: true });
    const o = (duration: number, delay = 0, easing = 'linear'): KeyframeAnimationOptions => ({ duration, delay, easing, fill: 'both' });
    const cam = (c: number) => `translate3d(0,0,${c}px)`;
    // the walk: up the carpet, a pause while the doors open, then down the aisle to the stand
    const walk = world.animate(CAMERA.map(([t, c, e]) => ({ transform: cam(c), offset: t / WALK, easing: `cubic-bezier(${e.join(',')})` })), o(WALK * 1000));
    // up the steps and onto the stage, level with the display
    lift.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-BY}px)` }], o(LIFT[1] * 1000, LIFT[0] * 1000, `cubic-bezier(${LIFT[2].join(',')})`));
    const [L, R] = world.querySelectorAll<HTMLElement>('.leaf');
    L.animate([{ transform: `translate3d(-150px,-240px,${DZ}px) rotateY(0deg)` }, { transform: `translate3d(-150px,-240px,${DZ}px) rotateY(100deg)` }], o(1400, 3400, 'cubic-bezier(.6,0,.2,1)'));
    R.animate([{ transform: `translate3d(0px,-240px,${DZ}px) rotateY(0deg)` }, { transform: `translate3d(0px,-240px,${DZ}px) rotateY(-100deg)` }], o(1400, 3400, 'cubic-bezier(.6,0,.2,1)'));
    // what is drawn when: the theater from the moment the doors open; the sky until the front of
    // the building covers it; the street until the camera is through the doors
    const when = (v: number) => { let t = 0; while (t < WALK && camAt(t) < v) t += 0.01; return t * 1000; };
    const show = (el: HTMLElement, at: number, on: boolean) => el.animate([{ visibility: on ? 'hidden' : 'visible' }, { visibility: on ? 'visible' : 'hidden' }], o(1, at));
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
    sky.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }], o(5000, 0, 'ease-in'));
    const pace = [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }];
    bob.animate(pace, { duration: 560, delay: 250, iterations: 5.5, easing: 'ease-in-out' });
    bob.animate(pace, { duration: 560, delay: 4700, iterations: 5, easing: 'ease-in-out' });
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
  }

  const onResize = () => {
    fit();
    placePanel();
    if (!playing) {
      clearTimeout(rz);
      rz = window.setTimeout(build, 150);
    }
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(); };

  fit();
  build();
  enter.addEventListener('click', play);
  skip.addEventListener('click', leave);
  addEventListener('resize', onResize);
  addEventListener('keydown', onKey);
  enter.focus({ preventScroll: true });

  // for checking frames: /?entrance&t=seconds holds the walk there
  const T = new URLSearchParams(location.search).get('t');
  if (T !== null && !Number.isNaN(Number(T))) {
    play();
    intro.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = Number(T) * 1000; });
    cancelAnimationFrame(raf);
  } else {
    idle();
  }
}
