// Brings in the 77 project photos Deepak shared on 2026-12-05 (Qutone expo
// pavilion, Jaiswal residence, villa, six kitchens) and removes repeated
// images: every image slot outside /gallery now shows a different photo,
// judged by content, not filename (the sp-* files are copies of jaiswal-*).
// /gallery is new and holds every photo on the site.
//
//   DRY_RUN=1 npx payload run scripts/apply-deepak-photos-2026-12.ts   # report only
//   npx payload run scripts/apply-deepak-photos-2026-12.ts             # apply
//
// Each slot is changed only while it still holds the image it replaces, so a
// re-run is a no-op and later editor changes are left alone. Every touched
// page is saved as a new published version (rollback from the admin).
//
// Superseded in part by remove-similar-photos-2026-12.ts, which dropped 27
// near-duplicates (some named below no longer exist). Do not re-run this one.

import { getPayload } from "payload";
import config from "../src/payload.config";

const DRY = process.env.DRY_RUN === "1";
const n2 = (n: number) => String(n).padStart(2, "0");
const Q = (n: number) => `/images/qutone-expo/qutone-expo-${n2(n)}.jpg`;
const R = (n: number) => `/images/residence/residence-${n2(n)}.jpg`;
const V = (n: number) => `/images/villa/villa-${n2(n)}.jpg`;
const K = (n: number) => `/images/kitchens/kitchen-project-${n2(n)}.jpg`;
const J = (n: number) => `/images/jaiswal/jaiswal-${n2(n)}.jpg`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Payload layout JSON
type Row = Record<string, any>;
/** [path within the page doc, image it replaces, new image, extra sibling fields] */
type Swap = [string, string, string, Row?];

const SWAPS: Record<string, Swap[]> = {
  home: [
    ["layout[0].spaces[0].image", "/images/sp-living.jpg", V(2)],
    ["layout[0].spaces[1].image", "/images/sp-bedroom.jpg", R(19)],
    ["layout[0].spaces[2].image", "/images/sp-office.jpg", J(8)],
    ["layout[0].spaces[3].image", "/images/kitchens/walnut-kitchen-02.jpg", K(3)],
    ["layout[0].spaces[4].image", "/images/sp-dining.jpg", R(1)],
    ["layout[0].spaces[5].image", "/images/bathrooms/marble-bath-01.jpg", R(27)],
    ["layout[1].featureImage", "/images/sp-living.jpg", Q(1)],
    ["layout[2].cards[1].image", "/images/service-commercial.jpg", Q(2),
      { tag: "Exhibition", title: "Qutone Expo Pavilion" }],
    ["layout[2].cards[2].image", "/images/service-kitchen.jpg", R(15),
      { tag: "Residential", title: "Jaiswal Residence" }],
    ["layout[6].bgImage", J(7), Q(15)],
  ],
  about: [
    ["layout[4].items[0].src", J(6), V(1), { title: "Floating TV Console & Panelled Wall" }],
    ["layout[4].items[1].src", J(12), V(5), { title: "Panelled Master Suite" }],
    ["layout[4].items[2].src", "/images/kitchens/walnut-kitchen-04.jpg", R(18), { title: "Handleless Modular Kitchen" }],
    ["layout[4].items[3].src", J(24), V(7), { title: "Walnut Cladding & Bar Corner" }],
    ["layout[7].bgImage", J(1), Q(14)],
  ],
  contact: [["layout[0].bgImage", J(1), V(8)]],
  faqs: [["layout[2].bgImage", "", J(19)]],
  locations: [
    ["layout[0].bgImage", J(8), J(52)],
    ["layout[3].bgImage", "", J(56)],
  ],
  process: [
    ["layout[1].steps[0].image", J(1), R(9)],
    ["layout[1].steps[1].image", J(3), J(20)],
    ["layout[1].steps[2].image", J(12), Q(22)],
    ["layout[1].steps[3].image", J(10), J(43)],
    ["layout[1].steps[4].image", J(17), V(4)],
  ],
  projects: [["layout[0].bgImage", J(4), Q(3)]],
  services: [
    ["layout[0].bgImage", J(4), Q(9)],
    ["layout[1].services[0].image", J(2), R(24)],
    ["layout[1].services[1].image", "/images/service-commercial.jpg", J(29)],
    ["layout[1].services[2].image", "/images/kitchens/oak-kitchen-03.jpg", K(5)],
    ["layout[1].services[3].image", J(7), J(57)],
    ["layout[1].services[4].image", J(13), R(29)],
    ["layout[3].bgImage", J(3), Q(13)],
  ],
  "services/commercial-office-interior-design": [
    ["layout[0].bgImage", "/images/service-commercial.jpg", J(71)],
    ["layout[1].image", "/images/service-commercial.jpg", J(48)],
    ["layout[3].bgImage", "", J(41)],
  ],
  "services/modular-kitchen-wardrobe-design": [
    ["layout[0].bgImage", "/images/kitchens/oak-kitchen-01.jpg", K(4)],
    ["layout[5].bgImage", "", R(13)],
  ],
  "services/renovation-remodeling": [
    ["layout[0].bgImage", J(13), R(20)],
    ["layout[1].image", "/images/bathrooms/marble-bath-04.jpg", R(28),
      { imageAlt: "Renovated bathroom with black marble walls, frameless glass shower and floating vanity" }],
    ["layout[3].bgImage", "", J(61)],
  ],
  "services/residential-interior-design": [
    ["layout[0].bgImage", J(6), V(3)],
    ["layout[1].image", J(3), R(26), { imageAlt: "Bedroom with a marble-look feature wall and upholstered bed" }],
    ["layout[3].photos[0].src", J(8), R(30), { title: "Living Room Console & Styling" }],
    ["layout[3].photos[1].src", J(11), R(22), { title: "Master Bedroom TV Wall & Wardrobe" }],
    ["layout[3].photos[2].src", J(17), R(5), { title: "Crockery Unit & Display Lighting" }],
    ["layout[5].bgImage", "", V(11)],
  ],
  "services/turnkey-interior-solutions": [
    ["layout[0].bgImage", J(7), J(23)],
    ["layout[3].bgImage", "", J(42)],
  ],
  testimonials: [
    ["layout[3].photos[0].src", J(4), R(23)],
    ["layout[3].photos[1].src", J(10), V(10)],
    ["layout[3].photos[2].src", J(19), R(2)],
    ["layout[4].bgImage", "", J(58)],
  ],
  "why-hause-interiors": [["layout[3].bgImage", "", J(22)]],
};

const REAL_KITCHENS = {
  blockType: "projectRibbon",
  eyebrow: "Delivered Projects",
  title: "Kitchens We've Built",
  linkLabel: "See the Full Gallery",
  linkHref: "/gallery",
  photos: [
    { src: R(14), title: "Handleless L-Shaped Run & Encaustic Floor" },
    { src: R(10), title: "Tall Unit with Built-in Microwave" },
    { src: R(17), title: "Kitchen Through a Glass Partition" },
    { src: K(1), title: "Long Island with Open Display Shelving" },
    { src: K(6), title: "Grey Lacquer Island & Stainless Hood" },
    { src: R(16), title: "Window Counter & Quartz Worktop" },
  ],
};

const NEW_PROJECTS = [
  {
    id: "qutone-expo-pavilion",
    title: "Qutone Tile & Stone Expo Pavilion",
    category: "Exhibitions & Pavilions",
    location: "Trade exhibition",
    scope: "Pavilion Design & Fit-Out",
    image: Q(21),
    description:
      "Exhibition pavilion under a pergola of exposed timber beams and festoon lighting, with arched black-framed windows, a checkerboard lawn-and-tile forecourt, and corridors of large-format porcelain and marble slabs.",
    highlights: [
      { value: "Timber pergola with festoon lighting" },
      { value: "Checkerboard lawn-and-tile forecourt" },
      { value: "Slab corridors and framed sample walls" },
    ],
  },
  {
    id: "jaiswal-residence",
    title: "Jaiswal Residence — Full Home Interiors",
    category: "Residences",
    location: "Private residence",
    scope: "Full-Home Design & Execution",
    image: R(12),
    description:
      "Complete apartment interiors: a handleless modular kitchen over patterned encaustic floor tiles, a glass-fronted crockery unit, marble-look TV walls, smoked-glass wardrobes and a black marble bathroom.",
    highlights: [
      { value: "Handleless kitchen with quartz worktops" },
      { value: "Lit glass-front crockery unit" },
      { value: "Black marble bathroom with glass shower" },
    ],
  },
  {
    id: "villa-interiors",
    title: "Villa Bedrooms, Lounge & Foyer",
    category: "Residences",
    location: "Private villa",
    scope: "Villa Interior Design & Styling",
    image: V(9),
    description:
      "Villa interiors with gloss walnut wall cladding and brass detailing, a double-height lounge, upholstered panel walls, floating TV consoles and styled foyer consoles.",
    highlights: [
      { value: "Gloss walnut cladding with brass inlays" },
      { value: "Upholstered panel bedroom walls" },
      { value: "Floating TV consoles and styled vignettes" },
    ],
  },
  {
    id: "modular-kitchen-installations",
    title: "Island Kitchen Installations",
    category: "Kitchens",
    location: "Multiple sites",
    scope: "Modular Kitchen Design & Installation",
    image: K(2),
    description:
      "Island kitchens in gloss white, black and grey lacquer, with stainless-steel hoods, integrated ovens, open display shelving and breakfast seating.",
    highlights: [
      { value: "Lacquered island units with breakfast seating" },
      { value: "Integrated ovens and stainless hoods" },
      { value: "Open display shelving" },
    ],
  },
];

// ---- gallery page: every photo on the site, grouped by project ----------
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const QUTONE_CAPTIONS: Record<number, string> = {
  1: "Pavilion frontage", 2: "Arched windows & forecourt", 3: "Pavilion entrance", 4: "Planter & blue marble slab",
  5: "Stair corridor", 6: "Slab corridor", 7: "Fireplace display", 9: "Slab bay", 14: "Pergola & festoon lights",
  15: "Pergola lighting", 22: "Sample board wall", 23: "Full-height slab rack", 24: "Framed tile samples",
  25: "Slab rack", 27: "Wood-look planks",
};
const RES_CAPTIONS: Record<number, string> = {
  1: "Dining & crockery unit", 2: "Crockery unit", 3: "Dining corner", 4: "Glass-front display unit", 5: "Display lighting",
  6: "Entrance nameplate", 7: "Entrance door", 8: "French doors", 9: "Hallway & French doors", 10: "Tall kitchen unit",
  11: "Built-in microwave", 12: "Handleless counter", 13: "Kitchen base units", 14: "L-shaped kitchen run",
  15: "Kitchen & encaustic floor", 16: "Window counter", 17: "Kitchen through glass partition", 18: "Hob wall",
  19: "Marble-look TV wall", 20: "Foyer", 21: "Smoked-glass wardrobe", 22: "Bedroom TV wall", 23: "TV wall detail",
  24: "TV wall & wardrobe", 25: "Glass wardrobe", 26: "Marble-look bedroom wall", 27: "Black marble bathroom",
  28: "Glass shower", 29: "Bathroom vanity", 30: "Living console",
};
const VILLA_CAPTIONS = ["TV console", "Double-height lounge", "Floating TV unit", "Styled console", "Panelled green bedroom",
  "Vanity & round mirror", "Bar corner", "Doorway to study", "Bedroom TV wall", "Tufted bed & panelling", "Lit TV wall panelling"];
const KITCHEN_CAPTIONS = ["Long island", "Black & red lacquer kitchen", "White island kitchen", "Black & white island kitchen",
  "White & yellow island", "Grey lacquer island"];
const AI = [
  ...range(1, 6).map((n) => `/images/kitchens/walnut-kitchen-${n2(n)}.jpg`),
  ...range(1, 5).map((n) => `/images/kitchens/oak-kitchen-${n2(n)}.jpg`),
  ...range(1, 5).map((n) => `/images/bathrooms/marble-bath-${n2(n)}.jpg`),
];
// jaiswal-18 and -28 are byte copies of -17 and -27; -39 is a phone screenshot of an ad.
const SHOWROOM = range(1, 90).filter((n) => ![18, 28, 39].includes(n)).map(J);
const BRANDED = [
  ["/images/service-residential.jpg", "Qutone experience centre reception"],
  ["/images/service-commercial.jpg", "Varmora tile collection"],
  ["/images/service-kitchen.jpg", "Varmora consultation bar"],
  ["/images/service-turnkey.jpg", "Pavit reception"],
  ["/images/service-renovation.jpg", "Dimore material wall"],
];

const ribbon = (eyebrow: string, title: string, photos: { src: string; title: string }[]) => ({
  blockType: "projectRibbon", eyebrow, title, linkLabel: "Start Your Project", linkHref: "/contact", photos,
});
const GALLERY_LAYOUT = (hero: Row, cta: Row) => [
  { ...hero, badge: "Gallery", title: "Every space, in one place.",
    subtitle: "Homes, kitchens, villas, experience centres and exhibition pavilions — photographed on site.",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Gallery" }], bgImage: Q(2) },
  ribbon("Residential", "Jaiswal Residence", range(1, 30).map((n) => ({ src: R(n), title: RES_CAPTIONS[n] }))),
  ribbon("Residential", "Villa Interiors", VILLA_CAPTIONS.map((t, i) => ({ src: V(i + 1), title: t }))),
  ribbon("Kitchens", "Modular Kitchens", KITCHEN_CAPTIONS.map((t, i) => ({ src: K(i + 1), title: t }))),
  ribbon("Exhibition", "Qutone Tile & Stone Expo Pavilion",
    range(1, 30).map((n) => ({ src: Q(n), title: QUTONE_CAPTIONS[n] ?? "Expo pavilion display" }))),
  ribbon("Commercial", "Experience Centres & Showrooms", [
    ...BRANDED.map(([src, title]) => ({ src, title })),
    ...SHOWROOM.map((src) => ({ src, title: "Experience centre display" })),
  ]),
  ribbon("3D Design Visualisations", "Kitchen & Bathroom Concepts",
    AI.map((src) => ({ src, title: src.includes("bath") ? "Bathroom concept" : "Kitchen concept" }))),
  { ...cta, bgImage: Q(30) },
];

// ---- helpers ---------------------------------------------------------------
function resolve(root: Row, path: string): [Row, string] {
  const parts = path.match(/[^.[\]]+/g)!;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped Payload layout JSON
  let o: any = root;
  for (const p of parts.slice(0, -1)) o = o?.[/^\d+$/.test(p) ? Number(p) : p];
  return [o, parts[parts.length - 1]];
}
const strip = (b: Row) => { const { id, ...rest } = b; return rest; };

const payload = await getPayload({ config });
const find = async (slug: string) =>
  (await payload.find({ collection: "pages", where: { slug: { equals: slug } }, depth: 0, limit: 1, draft: false, overrideAccess: true })).docs[0] as Row | undefined;
const save = async (doc: Row, log: string[], slug: string) => {
  if (!log.length) return console.log(`- ${slug}: already up to date`);
  console.log(`${DRY ? "~" : "+"} ${slug}:\n    ${log.join("\n    ")}`);
  if (!DRY) await payload.update({ collection: "pages", id: doc.id, data: { layout: doc.layout, _status: "published" } as never, overrideAccess: true });
};

let problems = 0;
for (const [slug, swaps] of Object.entries(SWAPS)) {
  const doc = await find(slug);
  if (!doc) { console.log(`! ${slug}: page not found`); problems++; continue; }
  doc.layout = structuredClone(doc.layout);
  const log: string[] = [];
  for (const [path, from, to, extra] of swaps) {
    const [parent, key] = resolve(doc, path);
    if (!parent) { console.log(`! ${slug} ${path}: path missing`); problems++; continue; }
    const cur = parent[key] ?? "";
    if (cur === to) continue;
    // An empty CTA background means "component default"; only ever fill it on a CTA block,
    // since inserting a block shifts later indices on a re-run.
    if (from === "" && parent.blockType !== "cta") continue;
    if (cur !== from) { console.log(`! ${slug} ${path}: holds ${cur || "(empty)"}, expected ${from || "(empty)"} — left alone`); problems++; continue; }
    parent[key] = to;
    if (extra) Object.assign(parent, extra);
    log.push(`${path}: ${from || "(default)"} -> ${to}`);
  }
  if (slug === "services/modular-kitchen-wardrobe-design" && !doc.layout.some((b: Row) => b.title === REAL_KITCHENS.title)) {
    const at = doc.layout.findIndex((b: Row) => b.blockType === "projectRibbon");
    doc.layout.splice(at === -1 ? 2 : at, 0, structuredClone(REAL_KITCHENS));
    log.push(`inserted "${REAL_KITCHENS.title}" (6 real kitchens) before the 3D gallery`);
  }
  if (slug === "projects") {
    const sec = doc.layout.find((b: Row) => b.blockType === "projectsSection");
    const have = new Set(sec.projects.map((p: Row) => p.id));
    const add = NEW_PROJECTS.filter((p) => !have.has(p.id));
    // Real projects first, ahead of the concept cards.
    const firstConcept = sec.projects.findIndex((p: Row) => p.concept);
    sec.projects.splice(firstConcept === -1 ? sec.projects.length : firstConcept, 0, ...structuredClone(add));
    add.forEach((p) => log.push(`added project card ${p.id}`));
  }
  await save(doc, log, slug);
}

// Gallery page
if (!(await find("gallery"))) {
  const faqs = await find("faqs");
  const hero = strip(faqs!.layout.find((b: Row) => b.blockType === "pageHero"));
  const cta = strip(faqs!.layout.find((b: Row) => b.blockType === "cta"));
  const layout = GALLERY_LAYOUT(hero, cta);
  const photos = layout.filter((b: Row) => b.blockType === "projectRibbon").reduce((n: number, b: Row) => n + b.photos.length, 0);
  console.log(`${DRY ? "~" : "+"} gallery: create page with ${photos} photos in ${layout.length - 2} sections`);
  if (!DRY) await payload.create({
    collection: "pages", overrideAccess: true,
    data: {
      title: "Gallery", slug: "gallery", _status: "published", layout,
      meta: { title: "Interior Design Gallery | Hause Interiors Delhi NCR",
        description: "Photos of homes, modular kitchens, villas, experience centres and exhibition pavilions designed and delivered by Hause Interiors." },
    } as never,
  });
} else console.log("- gallery: already exists");

// Navigation: header link after PORTFOLIO, footer link under Explore
const ss: Row = await payload.findGlobal({ slug: "site-settings", depth: 0, overrideAccess: true });
const nav: Row[] = ss.header?.navLinks ?? [];
const explore = (ss.footer?.columns ?? []).find((c: Row) => c.heading === "Explore");
const navLog: string[] = [];
if (!nav.some((l) => l.href === "/gallery")) {
  nav.splice(Math.max(0, nav.findIndex((l) => l.href === "/projects") + 1), 0, { label: "GALLERY", href: "/gallery" });
  navLog.push("header: GALLERY after PORTFOLIO");
}
if (explore && !explore.links.some((l: Row) => l.href === "/gallery")) {
  explore.links.splice(Math.max(0, explore.links.findIndex((l: Row) => l.href === "/projects") + 1), 0, { label: "Photo Gallery", href: "/gallery" });
  navLog.push("footer Explore: Photo Gallery");
}
if (navLog.length) {
  console.log(`${DRY ? "~" : "+"} site-settings:\n    ${navLog.join("\n    ")}`);
  if (!DRY) await payload.updateGlobal({ slug: "site-settings", data: { header: ss.header, footer: ss.footer } as never, overrideAccess: true });
} else console.log("- site-settings: already up to date");

console.log(problems ? `${problems} problem(s) — see "!" lines` : "no problems");
process.exit(problems ? 1 : 0);
