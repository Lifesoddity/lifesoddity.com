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

**The entrance** is an awards night as a late-2000s photo collage, like an early CGI music
video: real photographs cut out and stood up flat in a crude 3D street, a little low-res on
purpose, ironic rather than glossy. A first-person walk up a red carpet laid across a paved plaza;
on the horizon the downtown LA skyline stands under a pink dusk and snowy mountains, LIFE'S ODDITY
in white letters on the hills, searchlights sweeping. The press is a mix: the licensed black silhouettes with a white die-cut edge, and
photographed people, cameras over their faces, laid over the silhouettes or crouched at the rope,
all flashing. Photo palms line the street, chrome stanchions carry the red ropes, a white brick
front with a white lightbox marquee and two gold trophies opens through wooden double doors onto a
theater: red velvet curtains, red seats with the audience in silhouette, crystal chandeliers, a
white brick proscenium and a wood stage. The camera climbs the steps onto the stage to a merch
stand, and its lit display fills the screen.

**The shop** is the display, up close: plain white, every piece cut out and standing alone, a
monospace code under each, nothing else until the pointer asks. The pieces are the only colour.

The contrast is the point: the build-up is maximal, the payoff is quiet.

## Colors

- The shop uses ink on paper and one grey for what is secondary (`mute`), one hairline grey
  (`line`). No accent colour. A sold-out piece fades to 45% on the wall.
- The entrance takes its colours from its photographs: the pink and violet dusk, white brick and
  white lightboxes, red carpet, ropes, curtains and seats, chrome, wood, the gold of the trophies,
  the display's frame and the song's disc. Silhouettes are black with a white cut edge. The guest-list ribbon (home and product pages) is the one place the shop borrows them: red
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

- Photographed and cut out, then placed in real CSS perspective (`src/scripts/entrance/scene.ts`);
  the files are in `public/entrance/`. The silhouettes, the crowd, ropes, beams and flashes are
  still drawn in code. Seeded randomness, so every visit sees the same scene.
- The photographs are free photos from Unsplash and Pexels, whose licenses allow use in a store
  without credit; the people photographed hold a camera over their face. Sources: sky (Unsplash
  HQbd9QDXJfI), carpet (Unsplash jNZ97-wyGbA), palms (Unsplash lKdrxnoymxo, sK6vKcIOqsw), brick
  (Unsplash SwBG6zKsXQI), the hooded photographer (Unsplash 6B5B0uas8ns); stanchion (Pexels
  33162637), trophy (6532362), doors (10248448), photographers (16135635, 8476218, 17810370,
  10178917, 4449232, 3917727, 30677131), seats (18510749), curtain (4507866), chandelier
  (17911847), wood (12510533), paving (11255190).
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
