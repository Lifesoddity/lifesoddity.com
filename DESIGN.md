---
name: Life's Oddity
description: A first-person arrival at an awards night that ends on a plain wall of every piece.
colors:
  ink: "#000000"
  paper: "#FFFFFF"
  mute: "#6B6B6B"
  line: "#E8E8E8"
  sold: "#9A9A9A"
  night: "#04060F"
  dusk: "#6E1C4A"
  coral: "#EC6F80"
  peach: "#FFD9B0"
  teal: "#2E8F91"
  cream: "#FFF4E6"
  gold: "#D9AD4F"
  gold-light: "#F6DC8A"
  gold-dark: "#7A5418"
  carpet: "#C81C2A"
  velvet: "#7C1020"
typography:
  code:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "clamp(19px, 2.3vw, 31px)"
    fontWeight: 400
    letterSpacing: "0.08em"
  body:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
  marquee:
    fontFamily: "Anton, Impact, Arial Narrow, sans-serif"
    fontSize: "30px to 52px"
    fontWeight: 400
    letterSpacing: "0.14em to 0.22em"
spacing:
  pad: "max(4vw, 16px)"
  mast: "66px"
  wall-column-gap: "clamp(16px, 6vw, 100px)"
  wall-row-gap: "clamp(28px, 4vw, 48px)"
rounded:
  none: "0"
components:
  addbag:
    background: "#000000"
    color: "#FFFFFF"
    height: "52px"
    letterSpacing: "0.12em"
  size:
    border: "1px solid #E8E8E8"
    height: "44px"
    selected: "1px ink border plus a 1px inset ink ring"
  enter:
    background: "linear-gradient(#FBE7A6, #D7A948 55%, #A87A22)"
    color: "#1B1305"
    height: "56px"
---

# Design System: Life's Oddity

## Overview

Two worlds, one after the other.

**The entrance** is an evening out in mid-century Hollywood, painted like a gouache poster: a
first-person walk up a red carpet under a pink sky. Cream searchlights sweep a peach horizon, a
full moon and thin four-point sparkles hang over violet hills shaped like the logo's mountain
line, and LIFE'S ODDITY glows on the hillside where another city's sign would stand. A press pack
in black silhouette (licensed artwork, glossy lenses, white flash heads) flashes from behind red
ropes and gold stanchions, a crowd with phones up stands behind them, palms frame the street. A
teal Deco front with two giant gold trophies (the brand's own award, a figure holding the logo's
mountain) opens onto a theater: pink walls, teal velvet seats, chandeliers, a gold arch, red
curtains tied back. The camera climbs the steps onto the stage to a merch stand, and
its lit display fills the screen.

**The shop** is the display, up close: plain white, every piece cut out and standing alone, a
monospace code under each, nothing else until the pointer asks. The pieces are the only colour.

The contrast is the point: the build-up is maximal, the payoff is quiet.

## Colors

- The shop uses ink on paper and one grey for what is secondary (`mute`), one hairline grey
  (`line`). No accent colour. A sold-out piece fades to 45% on the wall.
- The entrance uses the mid-century palette: a plum-to-coral-to-peach sky (`dusk`, `coral`,
  `peach`), teal for the building and the seats (`teal`), cream highlights (`cream`), gold (posts,
  frames, the arch, the trophies, the song's disc) and reds (carpet, ropes, curtains). People are
  black silhouettes that fade to plum with distance. The guest-list ribbon (home and product pages) is the one place the shop borrows them: red
  velvet with gold edges. Light is warm: flashes are a cool white, everything else leans gold.

## Typography

- **IBM Plex Mono** for everything read in the shop: codes, names, prices, the bag, the buy box.
  Codes are the largest type in the shop, letter-spaced.
- **Anton** only in the entrance and what belongs to it: the hillside sign, the opening call, the
  MERCH sign, the guest-list ribbon and card. Always capitals.
- Weights 400 and 500 only.

## Layout

- The wall is the first screen of the home page and exactly one screen tall: the grid is centred
  in the space under the masthead. Columns follow the number of pieces (up to 2 on a phone, 3 from
  700px, 4 from 1100px), and on wide screens the piece size shrinks so up to three rows fit.
- The product page: photos on the left in a carousel, one at a time (the cut-out first, on white,
  then Shopify's photos), with thin arrows on either side and a "1 / 2" count under it; the code,
  name, price and buy box on the right, sticky. On a phone the carousel sits above and swipes. An
  archive piece's page is the same, with a guest-list button where the buy box would be.
- Side padding is `max(4vw, 16px)` everywhere.

## The Entrance (signature)

- Drawn, not photographed: every element is a shape in code (`src/scripts/entrance/scene.ts`),
  placed in real CSS perspective. Seeded randomness, so every visit sees the same scene.
- The 9-second walk starts by itself after a short hold on the opening frame; Skip and Escape
  leave at once. The song waits for a tap on the gold disc in the corner.
- Its last frame is the page, pixel for pixel: the merch stand's display is a copy of the
  masthead and the wall.
- Motion: transform and opacity only, Web Animations, no libraries.

## Components

- **Masthead:** the logo left, "Bag (n)" right, white, 66px, sticky. "Added" appears under the
  bag for two seconds after an add.
- **Wall item:** the cut-out, square, contained; the code under it; on hover or focus, the name
  and price (or "Act 1 archive"), always shown on touch screens. A piece with a back photo shows
  it on hover.
- **Buy box:** a "Size" label, the sizes as square-ish outlined buttons (sold out: struck through),
  one black full-width button that is never dead (PICK A SIZE, ADD TO BAG, CHECKOUT · BAG (n)),
  then "Between sizes? DM @lifesoddity."
- **Bag:** a white drawer from the right, hairline rules, the cut-out as the thumbnail, one black
  CHECKOUT button that goes to Shopify's checkout.
- **Footer:** one line of small grey print: the year and tagline, the profiles, the DM link,
  "Watch the entrance".

## Do's and Don'ts

### Do:

- Give every new product a cut-out on transparent or white before it goes on the wall.
- Keep the shop quiet: if something new needs colour, it belongs in the entrance.
- Check the entrance at a few `?t=` moments and its last frame against the page after any change
  to the wall or the masthead.

### Don't:

- Put a stand-in, a drawing or a "coming soon" box on the wall. Every square is a real piece.
- Add type sizes, weights or colours to the shop.
- Animate layout properties, or add a plane to the scene bigger than it needs to be.
