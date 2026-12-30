// What the site adds to a piece beyond what Shopify has. Two kinds of pieces:
// - Shopify products, keyed by handle. Optional: a product with no entry here is still on the
//   wall, with its first Shopify photo and a code made from its name.
// - Archive pieces from past drops that are no longer in Shopify. One stands on the wall once it
//   has a cut-out photo. It shows no price; its page (pages/archive/[key].astro) has its photos,
//   its drop and a guest-list button in place of the bag.

import type { ImageMetadata } from 'astro';
import { cutouts } from '../assets';

/** The piece alone, background removed, as it stands on the white wall. */
export interface Cutout {
  front: ImageMetadata;
  /** Shown when the pointer is over it on the wall, and second on its product page. */
  back?: ImageMetadata;
  alt: string;
  backAlt?: string;
}

export interface PieceExtra {
  /** The code under the piece on the wall ("SD-01"). Default: made from its name. */
  code?: string;
  /** Default: the first Shopify photo stands on the wall as it is. */
  cutout?: Cutout;
}

export const productExtras: Record<string, PieceExtra> = {
  'she-devil-tee': {
    cutout: {
      front: cutouts.sheDevil,
      alt: 'Black tee with a red She Devil graphic: a figure in a red corset with white barbed wings, a pink barbed bar, and a dictionary entry',
    },
  },
  'lifes-oddity-logo-tee': {
    cutout: {
      front: cutouts.spotlightTee,
      alt: "Black tee with the Life's Oddity logo across the chest: the mountain line over the dripping lettering, in silver",
    },
  },
};

export interface ArchivePiece extends PieceExtra {
  key: string;
  title: string;
  /** The drop it came from, shown under it on the wall: "Act 1" becomes "Act 1 archive". */
  drop: string;
  /** What the piece is, from the brand's own photos (never fabric or fit claims). */
  description: string;
  cutout: Cutout;
}

export const archivePieces: ArchivePiece[] = [
  {
    key: 'party-animal-jacket',
    title: 'Party Animal jacket',
    drop: 'Act 1',
    description: "A black zip hoodie: SECURITY on the chest and the back, LIFE'S ODDITY down both sleeves.",
    // Open question for the owner, never printed: is this the same piece as Act 1's Showtime
    // hoodie? Both photos show a black zip hoodie with SECURITY and LIFE OF THE PARTY on the back.
    // The Showtime hoodie joins the wall once it has a cut-out.
    cutout: {
      front: cutouts.jacketFront,
      back: cutouts.jacketBack,
      alt: "The Party Animal jacket, front: a washed black zip hoodie with SECURITY on the chest and LIFE'S ODDITY down both sleeves",
      backAlt: 'The Party Animal jacket, back: SECURITY and LIFE OF THE PARTY over a party collage',
    },
  },
];

/** Words left out when a code is made from a name: "The Spotlight tee" gives SP, not TS. */
export const codeSkipWords = ['the', 'a', 'tee', 't-shirt', 'shirt', 'hoodie', 'jacket', 'crewneck', 'sweatshirt', 'hat', 'cap', 'beanie', 'pants', 'shorts', 'tank', 'longsleeve'];
