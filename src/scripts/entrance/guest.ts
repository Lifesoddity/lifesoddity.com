// The guest list: at the doors, before they open, the walk pauses and asks for an email, for first
// word on every drop. "Not now" (or Escape) goes on in; a sign-up says so for a moment, then goes
// on in. It asks once per visit, and never again in this browser once someone is on the list.
//
// The email goes to the store's Shopify customer list, subscribed to its email marketing, so every
// customer is in one place: the card sends it to /api/guestlist, the site's small server function,
// which holds the private Shopify key. It is sent in the background, so the walk never leaves the
// page; if it does not go through, the card says so and "Not now" still goes in. "company" is a
// field people never see: a form that fills it in is a bot, and is told it worked.

const ENDPOINT = '/api/guestlist';
const LISTED = 'lo-listed';
const LATER = 'lo-guest-later';

const has = (store: Storage, key: string) => { try { return store.getItem(key) === '1'; } catch { return false; } };
const keep = (store: Storage, key: string) => { try { store.setItem(key, '1'); } catch { /* private mode */ } };

/** Whether the card should stop the walk at the doors at all. */
export const wanted = () => !has(localStorage, LISTED) && !has(sessionStorage, LATER);

export interface Guest {
  /** Show the card; resolves when the visitor has signed up or said not now. */
  ask(): Promise<void>;
  /** Close it without an answer (Skip). */
  close(): void;
  readonly open: boolean;
}

export function initGuest(): Guest | null {
  const form = document.querySelector<HTMLFormElement>('[data-guest]');
  if (!form) return null;
  const card: HTMLFormElement = form;
  const email = card.querySelector<HTMLInputElement>('input[type="email"]')!;
  const join = card.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const later = card.querySelector<HTMLButtonElement>('[data-guest-later]')!;
  const status = card.querySelector<HTMLElement>('[data-guest-status]')!;
  let finish: (() => void) | null = null;
  let sending = false;

  function end() {
    if (!finish) return;
    const f = finish;
    finish = null;
    card.classList.remove('is-on');
    card.inert = true;
    setTimeout(() => { if (!finish) card.hidden = true; }, 400);
    f();
  }

  later.addEventListener('click', () => { keep(sessionStorage, LATER); end(); });
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); keep(sessionStorage, LATER); end(); } });

  card.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending || !email.checkValidity()) { email.reportValidity(); return; }
    sending = true;
    join.disabled = true;
    status.textContent = '';
    try {
      const data = new FormData(card);
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(data.get('email') ?? '').trim(), company: String(data.get('company') ?? '') }),
      });
      if (!res.ok) throw new Error(String(res.status));
      keep(localStorage, LISTED);
      card.classList.add('is-done');
      status.textContent = card.dataset.done ?? '';
      setTimeout(end, 1400);
    } catch {
      status.textContent = card.dataset.failed ?? '';
      join.disabled = false;
    } finally {
      sending = false;
    }
  });

  return {
    ask() {
      return new Promise<void>((resolve) => {
        finish = resolve;
        card.hidden = false;
        card.inert = false;
        requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-on')));
        // ready to type on a computer; a phone opens its keyboard only on a tap in the field
        email.focus({ preventScroll: true });
      });
    },
    close() { end(); },
    get open() { return finish !== null; },
  };
}
