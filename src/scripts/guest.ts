// The guest list: a ribbon across the screen's bottom-right corner (components/ui/GuestRibbon.astro,
// on the home page and every product page) opens a card asking for an email, for first word on
// every drop (components/ui/GuestList.astro). It
// never opens by itself. A sign-up says so for a moment and closes; from then on the ribbon is gone
// in this browser (localStorage "lo-listed": the inline script in GuestRibbon.astro reads it before the
// first paint, so the ribbon never flashes).
//
// The email goes to the store's Shopify customer list, subscribed to its email marketing, so every
// customer is in one place: the card sends it to /api/guestlist, the site's small server function,
// which holds the private Shopify key. If it does not go through, the card says so and stays open.
// "company" is a field people never see: a form that fills it in is a bot, and is told it worked.

const ENDPOINT = '/api/guestlist';
const LISTED = 'lo-listed';

export function initGuest() {
  const found = document.querySelector<HTMLDialogElement>('[data-guest]');
  // the ribbon and any other button that opens the card (an archive page's), never the copy of the
  // ribbon on the stand's display in the entrance
  const openers = [...document.querySelectorAll<HTMLElement>('[data-guest-open]')].filter((el) => !el.closest('#intro'));
  if (!found || !openers.length) return;
  const dialog: HTMLDialogElement = found;
  const form = dialog.querySelector('form')!;
  const email = form.querySelector<HTMLInputElement>('input[type="email"]')!;
  const join = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const status = form.querySelector<HTMLElement>('[data-guest-status]')!;
  let sending = false;

  const open = () => {
    if (dialog.open) return;
    if (!form.classList.contains('is-done')) status.textContent = '';
    dialog.showModal();
    // ready to type on a computer; a phone opens its keyboard only on a tap in the field
    email.focus({ preventScroll: true });
  };
  for (const el of openers) el.addEventListener('click', open);
  dialog.querySelector('[data-guest-later]')!.addEventListener('click', () => dialog.close());
  // a tap outside the card closes it (the dialog itself is only hit around the card)
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending || !email.checkValidity()) { email.reportValidity(); return; }
    sending = true;
    join.disabled = true;
    status.textContent = '';
    try {
      const data = new FormData(form);
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(data.get('email') ?? '').trim(), company: String(data.get('company') ?? '') }),
      });
      if (!res.ok) throw new Error(String(res.status));
      try { localStorage.setItem(LISTED, '1'); } catch { /* private mode: the ribbon comes back next visit */ }
      form.classList.add('is-done');
      status.textContent = dialog.dataset.done ?? '';
      setTimeout(() => {
        dialog.close();
        document.documentElement.classList.remove('guest');
        document.getElementById('main')?.focus({ preventScroll: true });
      }, 1600);
    } catch {
      status.textContent = dialog.dataset.failed ?? '';
      join.disabled = false;
    } finally {
      sending = false;
    }
  });
}
