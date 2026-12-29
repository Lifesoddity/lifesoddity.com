// The facts the whole site shares: names, lines, links. One source, so a change here changes
// every page. Products (titles, prices, sizes, photos) are NOT here: they come from Shopify.

export const site = {
  name: "Life's Oddity",
  tagline: 'Life Is Odd',
  line: 'Highlighting the oddities of everyday life',
  bio: 'Hollywood dream turned nightmare',
  url: 'https://lifesoddity.com',
  /** Where checkout happens: Shopify's own checkout, on the store's Shopify address. The same
   *  address drives the in-page price refresh and the build (src/lib/shopify.ts STORE_DOMAIN). */
  checkoutDomain: (import.meta.env.PUBLIC_SHOPIFY_DOMAIN as string | undefined) || 'lifesoddity.myshopify.com',
  description: 'Streetwear released in drops. Highlighting the oddities of everyday life.',
};

/** The brand's profiles, without tracking parameters. YouTube and X stay out until their handles
 *  are confirmed: the ones linked from the old store returned "not found" on 23 Oct 2026. */
export const social = [
  { label: 'Instagram', href: 'https://www.instagram.com/lifesoddity/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@lifes.oddity' },
  { label: 'Pinterest', href: 'https://www.pinterest.com/lifesoddity/' },
];

/** How to reach Life's Oddity: an Instagram message, its main channel. No email address on the site. */
export const contact = {
  label: 'DM @lifesoddity',
  href: 'https://ig.me/m/lifesoddity',
};

/** The entrance's soundtrack: it plays on a tap on its disc, in the corner during the walk and in
 *  the masthead after it (scripts/entrance/tune.ts). The album release (After Hours), which Spotify does not mark explicit. Change the song here: its
 *  Spotify link, title and artist; prefer a version Spotify does not mark explicit. */
export const soundtrack = {
  title: 'Blinding Lights',
  artist: 'The Weeknd',
  spotify: 'https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b',
};
