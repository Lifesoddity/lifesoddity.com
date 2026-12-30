// The photo carousel on a piece's page (components/ui/Photos.astro). The track is a native
// horizontal scroller that snaps to each photo, so swiping, a trackpad and the arrow keys (once
// the track has focus) all work without script. Script adds the two arrows and the count: an
// arrow scrolls one photo along (at once under reduced motion), and the count follows the scroll
// whatever moved it. At either end the arrow that leads nowhere fades out; it stays in the page
// (aria-disabled, not disabled) so focus is never dropped when it fades.

export function initCarousels() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-carousel]')) {
    const track = root.querySelector<HTMLElement>('[data-track]');
    const prev = root.querySelector<HTMLButtonElement>('[data-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-next]');
    const index = root.querySelector<HTMLElement>('[data-index]');
    if (!track || !prev || !next || !index) continue;
    const slides = [...track.children] as HTMLElement[];
    const last = slides.length - 1;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let at = 0;
    let frame = 0;

    const show = (i: number) => {
      at = i;
      index.textContent = String(i + 1);
      prev.setAttribute('aria-disabled', String(i === 0));
      next.setAttribute('aria-disabled', String(i === last));
    };
    const go = (i: number) => {
      const k = Math.max(0, Math.min(last, i));
      track.scrollTo({ left: slides[k].offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth' });
    };

    prev.addEventListener('click', () => go(at - 1));
    next.addEventListener('click', () => go(at + 1));
    track.addEventListener('scroll', () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const i = Math.max(0, Math.min(last, Math.round(track.scrollLeft / track.clientWidth)));
        if (i !== at) show(i);
      });
    }, { passive: true });
    show(0);
  }
}
