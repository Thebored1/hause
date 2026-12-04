// Removes near-duplicate photos (same scene shot from almost the same spot)
// from every page, /gallery included, keeping one of each pair, and gives the
// affected page slots a different photo that is still unique site-wide.
//
//   DRY_RUN=1 npx payload run scripts/remove-similar-photos-2026-12.ts
//   npx payload run scripts/remove-similar-photos-2026-12.ts
//
// Replacement is by value within a page (each image appears once per page),
// so inserted blocks cannot shift it. Idempotent: a re-run finds nothing.

import { getPayload } from "payload";
import config from "../src/payload.config";

const DRY = process.env.DRY_RUN === "1";
const n2 = (n: number) => String(n).padStart(2, "0");
const Q = (n: number) => `/images/qutone-expo/qutone-expo-${n2(n)}.jpg`;
const R = (n: number) => `/images/residence/residence-${n2(n)}.jpg`;
const V = (n: number) => `/images/villa/villa-${n2(n)}.jpg`;
const J = (n: number) => `/images/jaiswal/jaiswal-${n2(n)}.jpg`;

// Near-duplicates to drop -> the photo kept from the same pair (for the record).
export const REMOVED: Record<string, string> = {
  [R(3)]: R(1), [R(4)]: R(2), [R(5)]: R(2), [R(6)]: R(7), [R(8)]: R(9), [R(12)]: R(16), [R(14)]: R(13),
  [R(18)]: R(15), [R(20)]: R(17), [R(22)]: R(19), [R(23)]: R(24), [R(28)]: R(27),
  [V(7)]: V(4),
  [Q(12)]: Q(7), [Q(15)]: Q(2), [Q(18)]: Q(17), [Q(20)]: Q(19), [Q(25)]: Q(23), [Q(28)]: Q(26),
  [J(69)]: J(68), [J(77)]: J(75), [J(89)]: J(41), [J(56)]: J(57),
  "/images/kitchens/oak-kitchen-02.jpg": "/images/kitchens/oak-kitchen-01.jpg",
  "/images/kitchens/walnut-kitchen-01.jpg": "/images/kitchens/walnut-kitchen-02.jpg",
  "/images/kitchens/oak-kitchen-05.jpg": "/images/kitchens/oak-kitchen-03.jpg",
  "/images/bathrooms/marble-bath-04.jpg": "/images/bathrooms/marble-bath-01.jpg",
};

type Row = Record<string, unknown>;
// Per page: [current image, replacement, extra fields for the same object]. A
// replacement of null drops the item from its array (photo ribbons only).
// An optional fourth element names an image that must still be on the page, for
// steps that only make sense before a later step in the same list has run.
const SWAPS: Record<string, [string, string | null, Row?, string?][]> = {
  home: [[Q(15), Q(4)]],
  about: [
    [R(18), R(7), { title: "Lattice Door & Entrance Nameplate" }],
    [V(7), J(27), { title: "Walnut Vanity & Accent Lighting" }],
  ],
  locations: [[J(56), J(53)]],
  projects: [
    [R(12), R(21)],
    ["/images/kitchens/oak-kitchen-02.jpg", "/images/kitchens/oak-kitchen-01.jpg"],
    ["/images/kitchens/walnut-kitchen-01.jpg", "/images/kitchens/walnut-kitchen-02.jpg"],
  ],
  services: [[R(29), J(78)]],
  "services/modular-kitchen-wardrobe-design": [
    [R(13), Q(10), undefined, R(14)], // CTA background; R13 moves into the ribbon below
    [R(14), R(13), { title: "Handleless Base Units & Encaustic Floor" }],
    ["/images/kitchens/walnut-kitchen-02.jpg", null],
    ["/images/kitchens/oak-kitchen-05.jpg", null],
  ],
  "services/renovation-remodeling": [
    [R(20), J(81)],
    [R(28), R(29)],
  ],
  "services/residential-interior-design": [
    [V(11), J(35)], // CTA background; V11 moves to testimonials (another page)
    [R(22), R(25), { title: "Smoked-Glass Wardrobe" }],
    [R(5), R(2)],
  ],
  testimonials: [
    [R(2), J(62)], // R2 has moved to the residential ribbon (another page)
    [R(23), V(11)],
  ],
};

const payload = await getPayload({ config });

/** Replace `from` wherever it appears in `node`; null removes array items holding it. */
function replace(node: unknown, from: string, to: string | null, extra: Row | undefined, hits: { n: number }): unknown {
  if (Array.isArray(node)) {
    const out = [];
    for (const item of node) {
      if (to === null && item && typeof item === "object" && Object.values(item).includes(from)) { hits.n++; continue; }
      out.push(replace(item, from, to, extra, hits));
    }
    return out;
  }
  if (node && typeof node === "object") {
    const o = node as Row;
    let touched = false;
    for (const [k, v] of Object.entries(o)) {
      if (v === from && to !== null) { o[k] = to; touched = true; hits.n++; }
      else o[k] = replace(v, from, to, extra, hits);
    }
    if (touched && extra) Object.assign(o, extra);
  }
  return node;
}

const { docs } = await payload.find({ collection: "pages", limit: 200, depth: 0, draft: false, overrideAccess: true });
for (const doc of docs as unknown as Row[]) {
  const slug = doc.slug as string;
  let layout = structuredClone(doc.layout) as unknown;
  const log: string[] = [];
  for (const [from, to, extra, requires] of SWAPS[slug] ?? []) {
    if (requires && !JSON.stringify(layout).includes(`"${requires}"`)) continue;
    const hits = { n: 0 };
    layout = replace(layout, from, to, extra, hits);
    if (hits.n) log.push(`${from} -> ${to ?? "(removed from ribbon)"}`);
  }
  if (slug === "gallery") {
    for (const from of Object.keys(REMOVED)) {
      const hits = { n: 0 };
      layout = replace(layout, from, null, undefined, hits);
      if (hits.n) log.push(`gallery: dropped ${from}`);
    }
  }
  // Anything removed still referenced here is a mistake in SWAPS.
  const left = Object.keys(REMOVED).filter((f) => JSON.stringify(layout).includes(`"${f}"`));
  if (left.length) { console.log(`! ${slug}: still uses ${left.join(", ")}`); process.exitCode = 1; }
  if (!log.length) { console.log(`- ${slug}: nothing to do`); continue; }
  console.log(`${DRY ? "~" : "+"} ${slug}: ${log.length} change(s)\n    ${log.join("\n    ")}`);
  if (!DRY) await payload.update({ collection: "pages", id: doc.id as string, data: { layout, _status: "published" } as never, overrideAccess: true });
}
process.exit(process.exitCode ?? 0);
