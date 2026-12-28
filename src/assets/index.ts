// The site's own images. Product photos are NOT here: they load from Shopify's image CDN. These
// are the logo and the cut-outs made from the product shots (the piece alone, background removed),
// which stand on the white wall the way Shopify's photos on coloured grounds cannot.
//
// file                                   subject                                   used on
// brand/logo-black.png                   the Life's Oddity wordmark                the masthead; gold on the
//                                                                                  entrance's marquee and counter
// cutouts/she-devil-cutout.webp          the She Devil tee, cut out                the wall, its product page, the bag
// cutouts/jacket-front|back-cutout.webp  the Party Animal jacket, front and back   the wall (the back on hover)
// cutouts/spotlight-logo-tee-cutout.webp the Spotlight Logo Tee, cut out from its    the wall, its product page, the bag
//                                        Shopify photo (grey studio background removed)

import logo from './brand/logo-black.png';
import sheDevilCutout from './cutouts/she-devil-cutout.webp';
import jacketFrontCutout from './cutouts/jacket-front-cutout.webp';
import jacketBackCutout from './cutouts/jacket-back-cutout.webp';
import spotlightTeeCutout from './cutouts/spotlight-logo-tee-cutout.webp';

export const brand = { logo };

export const cutouts = {
  sheDevil: sheDevilCutout,
  jacketFront: jacketFrontCutout,
  jacketBack: jacketBackCutout,
  spotlightTee: spotlightTeeCutout,
};
