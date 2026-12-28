// The site's small motions. Transform and opacity only, never looping, none at all when the
// visitor asks for reduced motion. (The entrance has its own: src/scripts/entrance/play.ts.)

export const reduceMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A short sideways nudge (160 ms) that points at a row: PICK A SIZE nudges the sizes. */
export function nudge(el: Element | null) {
  if (!el || reduceMotion()) return;
  (el as HTMLElement).animate(
    [
      { translate: '0px 0px' },
      { translate: '-7px 0px', offset: 0.25 },
      { translate: '6px 0px', offset: 0.55 },
      { translate: '-2px 0px', offset: 0.82 },
      { translate: '0px 0px' },
    ],
    { duration: 160, easing: 'ease-out' },
  );
}

/** A note that rises into place and fades in (ADDED under the bag). */
export function rise(el: Element | null) {
  if (!el || reduceMotion()) return;
  (el as HTMLElement).animate([{ opacity: 0, translate: '0 4px' }, { opacity: 1, translate: '0 0' }], { duration: 180, easing: 'ease-out' });
}
