// Every word on the site, in one place. The site speaks as Life's Oddity: short and plain, never
// about the founder in the third person. Nothing here promises what has not been confirmed.

export const home = {
  title: "Life's Oddity: Life Is Odd",
  description: 'Streetwear released in drops. Highlighting the oddities of everyday life.',
};

export const header = {
  bag: 'Bag',
  added: 'Added',
  skip: 'Skip to the pieces',
  home: "Life's Oddity, home",
};

/** The way in (components/home/Entrance.astro). "Showtime starts now." is the brand's own call,
 *  from its drop captions. */
export const entrance = {
  label: "The way into Life's Oddity",
  call: 'Showtime starts now.',
  enter: 'Enter',
  skip: 'Skip to the shop',
  /** On the hill over the city, letter by letter. */
  sign: "LIFE'S ODDITY",
  /** Over the merch stand on the stage. */
  merch: 'Merch',
  /** In the footer of every page: plays the entrance again on the home page. */
  again: 'Watch the entrance',
};

/** The guest list at the doors (scripts/entrance/guest.ts): the walk pauses there and asks for an
 *  email. The offer is first word on drops, nothing more, until the owner decides otherwise. */
export const guest = {
  title: 'Guest list',
  line: 'First word on every drop.',
  email: 'Email',
  placeholder: 'Your email',
  join: 'Get on the list',
  later: 'Not now',
  done: "You're on the list.",
  failed: "That didn't go through. Try again, or go on in.",
};

/** The soundtrack's place in the masthead, once the entrance is over (scripts/entrance/tune.ts). */
export const tune = {
  /** The song's name opens it in Spotify, whole (most visitors hear Spotify's 30-second preview). */
  open: (title: string, artist: string) => `${title} by ${artist}, in Spotify`,
  /** The masthead's disc, once the song has played: it pauses and plays it again. */
  play: (title: string) => `Play ${title}`,
  pause: (title: string) => `Pause ${title}`,
};

/** The wall of pieces (components/home/Wall.astro). */
export const wall = {
  title: "Life's Oddity",
  label: 'All pieces',
  /** Under an archive piece: "Act 1 archive". */
  archive: (drop: string) => `${drop} archive`,
};

export const status = {
  live: 'Out now',
  soldout: 'Sold out',
  archive: 'Archive',
};

/** The buy box (components/ui/BuyBox.astro, scripts/buy.ts). Its main button is never dead:
 *  PICK A SIZE, then ADD TO BAG, then CHECKOUT · BAG (n) (bag.goCheckout). */
export const buy = {
  /** The size row's group label. */
  size: 'Size',
  /** The main button before a size is chosen: pressing it points at the sizes. */
  pick: 'Pick a size',
  add: 'Add to bag',
  chosen: (size: string) => `Size ${size}. Add it to your bag.`,
  added: (title: string, size: string) => `In your bag: ${title}, size ${size}.`,
  /** The one fit line under the sizes, followed by the contact link (site.ts contact). */
  between: 'Between sizes?',
};

export const product = {
  back: 'All pieces',
  details: 'Details',
  /** Alt text when Shopify has none for a photo (it can be added in the Shopify admin). */
  alt: (title: string, i: number, n: number) => (n > 1 ? `The ${title}, photo ${i} of ${n}` : `The ${title}`),
};

export const bag = {
  title: 'Your bag',
  close: 'Close the bag',
  empty: 'Your bag is empty.',
  emptyLink: 'See the pieces',
  remove: 'Remove',
  less: 'One less',
  more: 'One more',
  size: 'Size',
  subtotal: 'Subtotal',
  shipping: 'Shipping and taxes are calculated at checkout.',
  checkout: 'Checkout',
  checkoutNote: 'You pay on Shopify’s checkout page.',
  missingItem: 'Item from your bag',
  lessFor: (t: string, s: string) => `One less: ${t}, size ${s}`,
  moreFor: (t: string, s: string) => `One more: ${t}, size ${s}`,
  removeFor: (t: string, s: string) => `Remove ${t}, size ${s}`,
  qtyNow: (n: number) => `Quantity ${n}`,
  removed: (t: string) => `${t} removed`,
  /** The ADD TO BAG button after an add: it opens the bag. */
  goCheckout: (n: number) => `Checkout · Bag (${n})`,
  /** The buy box's way to buy when script does not run. */
  noScript: 'Buy it on Shopify',
};

export const notFound = {
  title: 'Not here',
  code: '404',
  line: 'This page is not on the wall.',
  back: 'See all the pieces',
};
