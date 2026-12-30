// Every piece on the wall, live or archive, in one shape. One status function feeds every page,
// so the wall, the product page and the bag never disagree.

import type { ImageMetadata } from 'astro';
import { getProducts, type Product, type ProductImage } from './shopify';
import { archivePieces, codeSkipWords, productExtras } from '../content/pieces';

export type Status = 'live' | 'soldout' | 'archive';

/** A photo of a piece: one of the site's cut-outs, or a Shopify photo. */
export type Photo =
  | { kind: 'local'; image: ImageMetadata; alt: string; cutout: true }
  | { kind: 'shopify'; image: ProductImage; alt: string; cutout: false };

export interface Piece {
  key: string;
  /** The code under it on the wall, "SD-01". */
  code: string;
  title: string;
  status: Status;
  /** The Shopify product, for live and sold-out pieces. */
  product: Product | null;
  /** Its page: /products/<handle>/ for a Shopify piece, /archive/<key>/ for an archive piece. */
  href: string | null;
  /** What stands on the wall, and what shows when the pointer is over it. */
  front: Photo | null;
  back: Photo | null;
  /** Every photo, for the product page: the cut-outs first, then Shopify's. */
  photos: Photo[];
  description: string | null;
  /** Archive pieces only: the drop it came from, "Act 1". */
  drop: string | null;
}

/** The one status function. */
export function statusOf(product: Product | null): Status {
  if (!product) return 'archive';
  return product.available ? 'live' : 'soldout';
}

/** Two letters from the name: the initials of its first two words, or the first two letters of a
 *  single word, leaving out "the" and garment words. "She Devil tee" gives SD. */
function letters(title: string): string {
  const words = title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').split(/\s+/).filter((w) => w && !codeSkipWords.includes(w));
  const pick = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? title.toLowerCase()).replace(/[^a-z0-9]/g, '').slice(0, 2);
  return (pick || 'lo').toUpperCase().padEnd(2, 'X');
}

let cache: Promise<Piece[]> | null = null;

/** Live and sold-out products first (newest first), then the archive. */
export function getPieces(): Promise<Piece[]> {
  cache ??= getProducts().then((products) => {
    const taken = new Set<string>();
    const code = (title: string, set?: string) => {
      if (set) { taken.add(set); return set; }
      const base = letters(title);
      let n = 1;
      while (taken.has(`${base}-${String(n).padStart(2, '0')}`)) n++;
      const made = `${base}-${String(n).padStart(2, '0')}`;
      taken.add(made);
      return made;
    };
    // codes set by hand are reserved first, so a made one never takes them
    for (const extra of [...Object.values(productExtras), ...archivePieces]) if (extra.code) taken.add(extra.code);

    const live: Piece[] = products.map((product) => {
      const extra = productExtras[product.handle];
      const shopify: Photo[] = product.images.map((image) => ({ kind: 'shopify', image, alt: image.alt || product.title, cutout: false }));
      const cut: Photo[] = extra?.cutout
        ? [
            { kind: 'local', image: extra.cutout.front, alt: extra.cutout.alt, cutout: true },
            ...(extra.cutout.back ? [{ kind: 'local' as const, image: extra.cutout.back, alt: extra.cutout.backAlt ?? product.title, cutout: true as const }] : []),
          ]
        : [];
      const photos = [...cut, ...shopify];
      return {
        key: product.handle,
        code: extra?.code ?? code(product.title),
        title: product.title,
        status: statusOf(product),
        product,
        href: `/products/${product.handle}/`,
        front: photos[0] ?? null,
        back: cut[1] ?? null,
        photos,
        description: product.description,
        drop: null,
      };
    });
    const archive: Piece[] = archivePieces.map((p) => {
      const front: Photo = { kind: 'local', image: p.cutout.front, alt: p.cutout.alt, cutout: true };
      const back: Photo | null = p.cutout.back ? { kind: 'local', image: p.cutout.back, alt: p.cutout.backAlt ?? p.title, cutout: true } : null;
      return {
        key: p.key,
        code: p.code ?? code(p.title),
        title: p.title,
        status: 'archive',
        product: null,
        href: `/archive/${p.key}/`,
        front,
        back,
        photos: back ? [front, back] : [front],
        description: p.description,
        drop: p.drop,
      };
    });
    const order: Record<Status, number> = { live: 0, soldout: 1, archive: 2 };
    return [...live, ...archive].sort((a, b) => order[a.status] - order[b.status]);
  });
  return cache;
}
