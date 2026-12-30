# Working on lifesoddity.com

Read this before changing anything. It is for whoever maintains the site next, person or AI.

The site is the storefront of Life's Oddity, a small streetwear label. It opens on a
first-person arrival at an awards night: a red carpet under searchlights, the press flashing,
doors opening onto a theater, up onto the stage to the merch stand, whose lit display becomes the
shop. The shop itself is plain: every piece cut out on white, a code under each.

Shopify keeps the products, stock, orders and checkout. This site reads the products from
Shopify when it builds, refreshes price and stock in the page, keeps the bag in the visitor's
browser, and sends the bag to Shopify's own checkout. It is static (Astro), hosted on Netlify,
deployed from `main`.

`DESIGN.md` is the design reference. `README.md` has the going-live steps.

## Commands

| What | Command |
|---|---|
| Install (once, Node 22.12 or newer) | `npm install` |
| Work on it locally | `npm run dev` |
| Build what Netlify builds | `npm run build` (output in `dist/`) |
| Type check | `npm run check` |
| Save the current Shopify products as the offline fallback | `npm run snapshot` |

Do not add a dependency without the owner's yes. Astro is pinned to 7.3 on purpose: 7.4 needs a
newer Node than the owner's machine has.

## Where each kind of change is made

| Change | Where |
|---|---|
| A new product, a price, sizes, stock, product photos | Shopify admin only. The site picks it up on the next build: it joins the wall and gets its own page. |
| How a product stands on the wall | Its cut-out (the piece alone, background removed) in `src/assets/cutouts/`, listed in `src/assets/index.ts` and set in `src/content/pieces.ts` under its Shopify handle. Without one, its first Shopify photo stands there as it is, so make that photo the piece alone on white. The build log lists every product still waiting on a cut-out. |
| A piece's code under it on the wall ("SD-01") | Made from its name (the first letters of its first two words, leaving out "the" and garment words). To set one by hand: `code` in `src/content/pieces.ts`. |
| Archive pieces no longer in Shopify | `src/content/pieces.ts`, `archivePieces`. One stands on the wall once it has a cut-out, with no price. Its page is `src/pages/archive/[key].astro`: its photos, its drop, and a guest-list button in place of the bag. |
| Words on the site | `src/content/copy/common.ts`. The brand's name, lines and links: `src/content/site.ts`. |
| Colours, type, spacing | The tokens at the top of `src/styles/global.css`. The entrance has its own sheet, `src/styles/entrance.css`. |
| The wall | `src/components/home/Wall.astro`. The number of columns and the size of each piece follow the number of pieces. |
| The product page | `src/pages/products/[handle].astro`, with the buy box in `src/components/ui/BuyBox.astro` and the photo carousel in `src/components/ui/Photos.astro` (`src/scripts/carousel.ts`), shared with the archive pages. |
| Masthead, footer, bag | `src/components/layout/`. A change there shows on every page: check them all. |
| Behaviour in the browser (bag, buy button, live price) | `src/scripts/`. |
| The entrance | `src/components/home/Entrance.astro` (when it shows, the sky), `src/scripts/entrance/scene.ts` (every drawing and where it stands in 3D), `src/scripts/entrance/play.ts` (the walk, its timing, the hand-over to the page), `src/scripts/entrance/tune.ts` (the soundtrack), `src/styles/entrance.css` (its looks). |
| The soundtrack | The song is `soundtrack` in `src/content/site.ts` (its Spotify link, title and artist): change it there. |
| The guest list | The ribbon across the screen's bottom-right corner (`src/components/ui/GuestRibbon.astro`, on the home page inside the wall and on every product page) opens the card (`src/components/ui/GuestList.astro`, `src/scripts/guest.ts`), its words in `src/content/copy/common.ts` (`guest`). Where the emails go: `netlify/functions/guestlist.mts` (README, The guest list). |
| Reading Shopify | `src/lib/shopify.ts`. It uses the Storefront API when `SHOPIFY_STOREFRONT_TOKEN` is set, otherwise the store's public product pages, and falls back to `src/data/products.snapshot.json` if Shopify cannot be reached. |
| Headers, redirects, build settings | `netlify.toml`. |

## The entrance

- It plays once per visit (sessionStorage `lo-entered`), by itself, with no tap (the store owner's
  call): the opening frame is held about 1.3 seconds with "Showtime starts now." over it, and the
  walk starts once the page has loaded (1.5 seconds more at most), and only when the tab is being
  looked at. Skip and Escape end it at once. It never plays for a visitor who asks for reduced motion, and always plays on
  `/?entrance` (the footer's "Watch the entrance" link). Without script there is no entrance.
- The decision is made by a small inline script before the first paint, so the wall never flashes
  first.
- The last frame is the page itself: the display on the merch stand is a copy of the masthead and
  the wall, placed so that when the camera stops it covers the screen pixel for pixel. Anything
  that changes the wall's first screen changes the display too, with no extra work. Keep the
  wall's first screen exactly one screen tall.
- `/?entrance&t=4.6` holds the walk at 4.6 seconds, for checking frames (without the music).
- The guest list never interrupts: a red ribbon fixed across the screen's bottom-right corner opens
  a card asking for an email (`GuestRibbon.astro`, `GuestList.astro`, `scripts/guest.ts`). It is on
  the home page and every product page. On the home page it sits in the wall's markup, so the
  stand's display shows it too, fixed to the display's corner (the display is transformed).
  Both its ends are cut by real edges; a ribbon cut by the masthead's bottom looked chopped off.
  The song's disc leaves the walk's bottom-right corner at 6.8 s, before the ribbon gets there. It shows only with script and is gone once someone has signed up
  in that browser (localStorage `lo-listed`, read by an inline script in `GuestRibbon.astro` before the
  first paint). The email goes to `/api/guestlist`, a Netlify server function that adds it to the
  Shopify customers, subscribed and tagged "guest list", with a private app's key held in
  Netlify's environment variables. The offer on the card is first word on drops; change it only
  when the owner decides one (a discount code is set up in Shopify first).
- The soundtrack plays on a tap (`tune.ts`): browsers allow sound only from one, and an iPhone
  only from a tap on the embedded player's own button. So Spotify's small player loads with the
  entrance, cut down to its play button, and during the walk it sits exactly under the gold disc
  in the bottom-right corner, beside the song's name (its position in the player was measured,
  `AT` in `tune.ts`); the tap goes through our drawn disc to it. The disc stays on the right so
  the player hanging off it to the left stays on a phone's screen. A tap on the song's name plays
  through Spotify's API, which computers and Android allow. After the walk the button sits in the
  masthead; once the song has played, our own button takes over (after a pause Spotify covers its
  player with a "Get Spotify" offer).
  Visitors not logged into Spotify hear its 30-second preview. The player is never moved in the
  page or hidden outright, only placed by transform and faded. To check it in headless Chrome, do
  not emulate a screen size (`Emulation.setDeviceMetricsOverride`): clicks then never reach the
  player, on this site or any other. Use a real window size, and leave a few milliseconds between
  the press and the release.
- The press photographers are artwork the store licensed, traced into outlines in
  `src/scripts/entrance/press.art.ts` (two groups of three, their lenses and flash heads measured).
  It is in this public repository for now, by the owner's decision, and is to move to the store's
  Shopify files later; do not copy it elsewhere or reuse it outside this site. Without that file
  the scene falls back to the drawn photographers in `scene.ts`.
- The photographed pieces of the entrance are in `public/entrance/`, small on purpose (the look is
  low-res, and every pixel costs an iPhone memory). Cut-outs were lifted from their photos with the
  subject lifting built into macOS and saved as WebP with transparency; the photographed press
  carry a white card edge like the silhouettes. Their sources and licenses are listed in
  DESIGN.md. A new photo is free to use commercially (Unsplash, Pexels) or the store's own.
- Its world units, the depth of each part (doors, stage, counter, display) and the timeline are
  described at the top of `scene.ts` and `play.ts`. Moving one part means checking the frames
  around it: the inside stays lower than the front of the building and inside its width, or it
  shows over the roof from the street.
- Performance (the owner notices lag): every motion is a transform or an opacity. What cannot be
  seen is not drawn: the theater (`.inside`) only from the moment the doors open, the street
  (`.street`) and the sky only until the camera is through the doors, and each piece of the world
  from the moment it has gone by for good (`data-out`, worked out from the camera's path in
  `scene.ts`). Flashes are fired as the walk reaches them, never all set up at once. Long floors,
  walls and ceilings are cut into short pieces so none passes through the camera while on screen,
  and there is no single huge plane. The world is emptied when the entrance ends.
- Memory on iPhones (the first v2 preview crashed Safari on a phone, "A problem repeatedly
  occurred"): Safari draws every piece at its own size times the screen's density, whatever size
  it shows at, and while anything above the world is animated it draws every piece whole. So:
  the camera's steps are part of the camera's one animation on `.world` (`walkFrames`), never a
  separate animated element above it; and the frame is built at `--k` of its size (CSS zoom) and
  shown 1/k times larger, about 1.25 device pixels per pixel on any screen, with the display at
  the end back at full size so the hand-over stays sharp. That took the walk from over a gigabyte
  of graphics memory to about 200 MB on an iPhone. Photo textures on the big walls and floors
  (brick, carpet, wood, velvet) cost far more than their file size: the collage at 1.5 pixels per
  pixel peaked near 400 MB, hence 1.25. Measure a change in the iPhone simulator (Xcode): the
  `footprint` tool on Safari's `com.apple.WebKit.GPU` process, IOSurface line, sampled through
  the whole walk (`--sample 0.3`), three runs each, quitting Safari between runs: one run alone
  varies by 100 MB or more.

## Design rules (the short version; DESIGN.md has the rest)

- Two worlds. The entrance: an awards night as a late-2000s photo collage, real photos cut out and stood up in perspective. The shop: white, black,
  IBM Plex Mono, nothing that competes with the pieces.
- Every piece on the wall is a real piece: a Shopify product or an archive piece with its own
  photo. Never a stand-in.
- The buy button is never greyed out unless the piece is sold out: PICK A SIZE, then ADD TO BAG,
  then CHECKOUT · BAG (n).
- Motion: animate only `transform` and `opacity`. The owner notices lag.

## Writing rules

- The site speaks as Life's Oddity, in the brand's own words: "Highlighting the oddities of
  everyday life", "Life Is Odd", "Showtime starts now." Never "he", "his" or "him" about the founder.
- Never invent a fact. A fact not given yet is left out.
- Nothing technical on screen: no "null", no raw decimals, no labels like "from API". Prices are
  whole dollars.
- No em dashes. Short, plain sentences.

## Before pushing

1. `npm run build` exits 0. Read the `[launch]` lines in its log: what the site still waits on.
2. `npm run check` shows 0 errors.
3. Look at every page you touched at 375, 768, 1024, 1280x720 and 1440 wide: no sideways
   scroll, no text over text, no empty boxes. For the entrance, check a few frames with `?t=`
   and that the last frame (`t=8.6`) matches the page (`t=9.6`).
4. Work on a branch: a pull request gets a free Netlify preview. Merge to `main` in batches:
   every production deploy costs Netlify credits.

## Public repository

This repository is public. Never commit tokens, emails, account ids, IP addresses or DNS values.
Secrets live in a git-ignored `.env` locally and in Netlify's environment variables. The
variables the site reads:

- `PUBLIC_SHOPIFY_DOMAIN`: the store's Shopify address for checkout and the live price refresh.
- `SHOPIFY_STOREFRONT_TOKEN` (optional): read products through the Storefront API.
- `LAUNCH_STRICT=1`: a build that is missing a launch fact stops instead of deploying.
