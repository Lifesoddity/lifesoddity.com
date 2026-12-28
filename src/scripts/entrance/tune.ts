// The soundtrack (content/site.ts soundtrack): it starts with the tap on ENTER.
//
// Browsers allow sound only from a tap, and an iPhone only from a tap on Spotify's own play
// button. So while the entrance waits, Spotify's small player loads (its iFrame API) and is cut
// down to its play button, set exactly over the disc on ENTER, with our disc drawn over it (the
// tap goes through to Spotify's button). A tap on the disc plays on any phone, and the walk starts
// with it; a tap on the rest of ENTER plays through the API, which computers and Android allow.
// After the walk the same button sits in the masthead, under our play/pause disc. Once the song
// has played, our own button takes the taps there and pauses or plays it through the API: after a
// pause Spotify lays a "Get Spotify" offer over its player, where a tap would land on the offer.
// The song's name beside it opens the song in Spotify. Visitors not
// logged into Spotify in that browser (most, inside Instagram) hear Spotify's 30-second preview.
// Nothing from Spotify loads unless the entrance shows, and the iframe is never moved in the page
// or hidden outright (that could reload it and stop the music): only placed, by transform, and
// faded out during the walk.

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
  /** ENTER was pressed: play (if nothing plays yet) and step aside for the walk. */
  start(): void;
  /** The entrance is handing over (any number of calls): the button goes to the masthead. */
  dock(): void;
}

export function initTune(onTap: () => void): Tune | null {
  const box = document.querySelector<HTMLElement>('[data-tune]');
  const url = box?.dataset.url;
  const disc = document.querySelector<HTMLElement>('[data-enter-disc]');
  if (!box || !url || !disc) return null;
  const tune: HTMLElement = box;
  // the player hangs off the placed point so its play button is centred on it, cut down to it
  const frame = tune.querySelector<HTMLElement>('.tune-frame')!;
  frame.style.left = `${-AT.x}px`;
  frame.style.top = `${-AT.y}px`;
  frame.style.clipPath = `circle(13px at ${AT.x}px ${AT.y}px)`;
  let mode: 'gate' | 'away' | 'dock' = 'gate';
  let controller: Controller | null = null;
  let started = false, wanted = false, tapped = false, played = false, playing = false;
  const button = tune.querySelector<HTMLButtonElement>('[data-tune-own]')!;
  button.addEventListener('click', () => controller?.togglePlay());
  function ownState() {
    button.hidden = !(mode === 'dock' && played);
    button.setAttribute('aria-label', (playing ? tune.dataset.pause : tune.dataset.play) ?? '');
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
    ownState();
    place();
  }

  // a tap on Spotify's button: the music starts, or the page loses focus to its iframe. Focus
  // goes on the press, so the walk waits a moment for the release: hiding the button mid-tap would
  // swallow the click and the music with it.
  const went = () => {
    if (mode !== 'gate' || tapped) return;
    tapped = true;
    started = true;
    onTap();
  };
  addEventListener('blur', () => setTimeout(() => {
    if (document.activeElement === tune.querySelector('iframe')) setTimeout(went, 400);
  }));

  const api = new Promise<IFrameAPI>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => reject(new Error('Spotify did not load'));
    document.head.appendChild(s);
  });
  // the disc sits at the end of ENTER so on a phone the player hanging off it stays nearly all on
  // screen, as the radio of the first design had it (it played on iPhones)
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
        if (playing) { played = true; went(); }
        ownState();
      });
      controller = c;
      if (wanted && !started) { started = true; c.play(); }
      show();
    });
  }).catch(() => { /* no music: ENTER still goes in */ });

  // ENTER's words and the bag's count move the spots: follow them
  addEventListener('resize', place, { passive: true });
  const follow = new ResizeObserver(place);
  follow.observe(disc);
  const bag = document.querySelector('[data-bag-button]');
  if (bag) follow.observe(bag);
  document.fonts?.ready.then(place);

  return {
    start() {
      mode = 'away';
      show();
      if (started) return;
      if (controller) { started = true; controller.play(); } else wanted = true;
    },
    dock() {
      if (mode === 'dock') return;
      mode = 'dock';
      tune.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
      const slot = own('[data-tune-slot]');
      if (slot) slot.hidden = !controller;
      show();
    },
  };
}
