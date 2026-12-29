// The soundtrack (content/site.ts soundtrack): the walk starts by itself, and the song waits for a
// tap, because browsers allow sound only from a tap, and an iPhone only from a tap on Spotify's own
// play button.
//
// So Spotify's small player loads with the entrance (its iFrame API) and is cut down to its play
// button. During the walk that button sits exactly under the disc in the corner of the scene (the
// song's name beside it), with our disc drawn over it: the tap goes through to Spotify's button,
// which plays on any phone. A tap on the song's name plays through the API, which computers and
// Android allow. After the walk the same button sits in the masthead, under our play/pause disc.
// Once the song has played, our own button takes the taps and pauses or plays it through the API:
// after a pause Spotify lays a "Get Spotify" offer over its player, where a tap would land on the
// offer. The song's name in the masthead opens the song in Spotify. Visitors not logged into
// Spotify in that browser (most, inside Instagram) hear Spotify's 30-second preview.
// Nothing from Spotify loads unless the entrance shows, and the iframe is never moved in the page
// or hidden outright (that could reload it and stop the music): only placed, by transform, and
// faded out between the corner and the masthead. It waits in the corner, unseen, from the moment
// it loads: a player parked off screen and brought on at the last moment sometimes missed the
// first tap.

interface Controller {
  play(): void;
  togglePlay(): void;
  addListener(event: 'playback_update', cb: (e: { data?: { isPaused?: boolean } }) => void): void;
}
interface IFrameAPI {
  createController(el: HTMLElement, options: { url: string; width: number; height: number }, cb: (c: Controller) => void): void;
}
declare global {
  interface Window { onSpotifyIframeApiReady?: (api: IFrameAPI) => void }
}

/** Where the play button is in Spotify's 320 by 80 player: a circle of radius 14.5 centred at
 *  293.5, 56, measured on an iPhone and on a computer (December 2026). Only a circle of 13 around
 *  it is left uncovered, so every tap there lands on the button. */
const AT = { x: 293.5, y: 56 };

export interface Tune {
  /** The walk has started: the disc and the song's name show in the corner of the scene. */
  walk(): void;
  /** The walk is ending: the disc fades out of the corner (the music, if any, goes on). */
  away(): void;
  /** The entrance is handing over (any number of calls): the button goes to the masthead. */
  dock(): void;
}

export function initTune(): Tune | null {
  const box = document.querySelector<HTMLElement>('[data-tune]');
  const url = box?.dataset.url;
  const chip = document.querySelector<HTMLElement>('[data-sound]');
  const disc = document.querySelector<HTMLElement>('[data-sound-disc]');
  if (!box || !url || !chip || !disc) return null;
  const tune: HTMLElement = box, corner: HTMLElement = chip;
  // the player hangs off the placed point so its play button is centred on it, cut down to it
  const frame = tune.querySelector<HTMLElement>('.tune-frame')!;
  frame.style.left = `${-AT.x}px`;
  frame.style.top = `${-AT.y}px`;
  frame.style.clipPath = `circle(13px at ${AT.x}px ${AT.y}px)`;
  let mode: 'wait' | 'walk' | 'away' | 'dock' = 'wait';
  let controller: Controller | null = null;
  let played = false, playing = false;
  const button = tune.querySelector<HTMLButtonElement>('[data-tune-own]')!;
  const name = corner.querySelector<HTMLButtonElement>('[data-sound-play]')!;
  const tap = () => { if (!controller) return; if (played) controller.togglePlay(); else controller.play(); };
  button.addEventListener('click', tap);
  name.addEventListener('click', tap);
  function labels() {
    const label = (playing ? tune.dataset.pause : tune.dataset.play) ?? '';
    button.hidden = !played || (mode !== 'walk' && mode !== 'dock');
    button.setAttribute('aria-label', label);
    name.setAttribute('aria-label', label);
  }

  // the page's own masthead, never the copy of it on the stand's display
  const own = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].find((el) => !el.closest('#intro'));
  const target = () => (mode === 'dock' ? own('[data-tune-spot]') : disc);
  function place() {
    const el = target();
    if (!el || mode === 'away') return;
    const r = el.getBoundingClientRect();
    tune.style.transform = `translate(${(r.left + r.width / 2).toFixed(1)}px,${(r.top + r.height / 2).toFixed(1)}px)`;
  }
  function show() {
    tune.dataset.mode = mode;
    tune.hidden = !controller;
    // the corner is laid out all along (so the player can wait under its disc), shown with the walk
    const on = !!controller && mode === 'walk';
    corner.dataset.on = String(on);
    corner.inert = !on;
    // the masthead's slot shows once there is a button to put in it, even if Spotify came late
    const slot = own('[data-tune-slot]');
    if (slot && mode === 'dock') slot.hidden = !controller;
    labels();
    place();
  }

  const api = new Promise<IFrameAPI>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => reject(new Error('Spotify did not load'));
    document.head.appendChild(s);
  });
  // the disc is in the right-hand corner so on a phone the player hanging off it, to its left,
  // stays on screen, as the radio of the first design had it (it played on iPhones)
  api.then((a) => {
    const mount = tune.querySelector<HTMLElement>('[data-tune-mount]')!;
    // the dark player (theme 0), so the button under our disc matches it
    const dark = new URL(url);
    dark.search = '';
    dark.searchParams.set('theme', '0');
    a.createController(mount, { url: dark.href, width: 320, height: 80 }, (c) => {
      c.addListener('playback_update', (e) => {
        playing = e.data?.isPaused === false;
        tune.dataset.state = playing ? 'playing' : 'paused';
        corner.dataset.state = tune.dataset.state;
        if (playing) played = true;
        labels();
      });
      controller = c;
      show();
    });
  }).catch(() => { /* no music: the walk goes on without it */ });

  // the song's name and the bag's count move the spots: follow them
  addEventListener('resize', place, { passive: true });
  const follow = new ResizeObserver(place);
  follow.observe(disc);
  const bag = document.querySelector('[data-bag-button]');
  if (bag) follow.observe(bag);
  document.fonts?.ready.then(place);

  return {
    walk() {
      if (mode !== 'wait') return;
      mode = 'walk';
      show();
    },
    away() {
      if (mode !== 'walk' && mode !== 'wait') return;
      mode = 'away';
      show();
    },
    dock() {
      if (mode === 'dock') return;
      mode = 'dock';
      tune.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
      show();
    },
  };
}
