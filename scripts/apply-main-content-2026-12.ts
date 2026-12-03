// Carries main's October content changes (kitchen/bathroom imagery, the
// kitchen gallery, six concept project cards) into an already-seeded CMS
// without re-running the seeds, which would overwrite admin edits.
//
//   npx payload run scripts/apply-main-content-2026-12.ts            # apply
//   DRY_RUN=1 npx payload run scripts/apply-main-content-2026-12.ts  # report only
//
// Needs migration 20261203_191559_concept_projects_payload_3_94 first: the
// concept cards write the `concept` column it adds.
//
// Each change only fires while the field still holds the value it replaces, so
// re-running is a no-op and anything an editor has since changed is left alone.
// Every touched page is saved as a new published version, so the admin's
// version history can roll any of it back.

import { getPayload } from "payload";
import config from "../src/payload.config";
import { defaultProjects } from "../src/components/ProjectFilterGrid";

const DRY = process.env.DRY_RUN === "1";

type Row = Record<string, unknown> & { blockType?: string; id?: string };

const KITCHEN_GALLERY: Row = {
  blockType: "projectRibbon",
  eyebrow: "3D Design Visualisations",
  title: "Kitchen Design Gallery",
  linkLabel: "View All Projects",
  linkHref: "/projects",
  photos: [
    { src: "/images/kitchens/walnut-kitchen-02.jpg", title: "Walnut Island & Shaker Cabinetry" },
    { src: "/images/kitchens/oak-kitchen-03.jpg", title: "Fluted Oak Island & Taupe Matte Finish" },
    { src: "/images/kitchens/walnut-kitchen-04.jpg", title: "Parallel Run with Built-in Ovens" },
    { src: "/images/kitchens/oak-kitchen-05.jpg", title: "Tall Units & Integrated Appliances" },
    { src: "/images/kitchens/walnut-kitchen-06.jpg", title: "U-Shaped Layout with Island" },
    { src: "/images/kitchens/oak-kitchen-04.jpg", title: "Marble Worktop & Brass Fixtures" },
  ],
};

/** Replace `field` on `row` only while it still holds `from`. */
function swap(row: Row, field: string, from: string, to: string, log: string[], label: string) {
  if (row[field] === from) {
    row[field] = to;
    log.push(`${label}: ${from} -> ${to}`);
  }
}

const edits: Record<string, (layout: Row[], log: string[]) => void> = {
  home(layout, log) {
    for (const b of layout.filter((b) => b.blockType === "hero")) {
      for (const s of (b.spaces as Row[]) ?? []) {
        swap(s, "image", "/images/sp-kitchen.jpg", "/images/kitchens/walnut-kitchen-02.jpg", log, "hero Modular Kitchens");
        swap(s, "image", "/images/sp-bathroom.jpg", "/images/bathrooms/marble-bath-01.jpg", log, "hero Bathrooms");
      }
    }
  },

  about(layout, log) {
    for (const b of layout.filter((b) => b.blockType === "galleryRibbon")) {
      for (const it of (b.items as Row[]) ?? []) {
        if (it.title === "Gourmet Modular Kitchen") {
          swap(it, "src", "/images/jaiswal/jaiswal-18.jpg", "/images/kitchens/walnut-kitchen-04.jpg", log, "gallery kitchen tile");
        }
      }
    }
  },

  services(layout, log) {
    for (const b of layout.filter((b) => b.blockType === "servicesShowcase")) {
      for (const s of (b.services as Row[]) ?? []) {
        if (s.slug === "modular-kitchen-wardrobe-design") {
          swap(s, "image", "/images/jaiswal/jaiswal-21.jpg", "/images/kitchens/oak-kitchen-03.jpg", log, "kitchen card");
        }
      }
    }
  },

  "services/modular-kitchen-wardrobe-design"(layout, log) {
    for (const b of layout) {
      if (b.blockType === "pageHero") {
        swap(b, "bgImage", "/images/jaiswal/jaiswal-18.jpg", "/images/kitchens/oak-kitchen-01.jpg", log, "hero");
      }
      if (b.blockType === "specFeature" && b.image === "/images/jaiswal/jaiswal-21.jpg") {
        swap(b, "image", "/images/jaiswal/jaiswal-21.jpg", "/images/kitchens/walnut-kitchen-05.jpg", log, "materials image");
        b.imageAlt = "Walnut kitchen island with marble worktop and brass hardware";
      }
    }
    const hasGallery = layout.some((b) => b.blockType === "projectRibbon" && b.title === KITCHEN_GALLERY.title);
    const at = layout.findIndex((b) => b.blockType === "layoutCards");
    if (!hasGallery && at !== -1) {
      layout.splice(at + 1, 0, structuredClone(KITCHEN_GALLERY));
      log.push("inserted Kitchen Design Gallery after the layouts section");
    }
  },

  "services/renovation-remodeling"(layout, log) {
    for (const b of layout.filter((b) => b.blockType === "checklistFeature")) {
      if (b.image === "/images/service-renovation.jpg") {
        swap(b, "image", "/images/service-renovation.jpg", "/images/bathrooms/marble-bath-04.jpg", log, "renovation image");
        b.imageAlt = "Renovated bathroom with marble cladding, walnut vanity and freestanding tub";
      }
    }
  },

  projects(layout, log) {
    for (const b of layout.filter((b) => b.blockType === "projectsSection")) {
      const rows = ((b.projects as Row[]) ?? []);
      const have = new Set(rows.map((r) => r.id));
      for (const p of defaultProjects.filter((p) => p.concept && !have.has(p.id))) {
        rows.push({ ...p, highlights: p.highlights.map((value) => ({ value })) });
        log.push(`added concept card ${p.id}`);
      }
      b.projects = rows;
    }
  },
};

const payload = await getPayload({ config });
let changedPages = 0;

for (const [slug, edit] of Object.entries(edits)) {
  const found = await payload.find({
    collection: "pages",
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
    draft: false,
    overrideAccess: true,
  });
  const doc = found.docs[0];
  if (!doc) {
    console.log(`- ${slug}: not found, skipped`);
    continue;
  }

  const layout = structuredClone((doc.layout ?? []) as Row[]);
  const log: string[] = [];
  edit(layout, log);

  if (log.length === 0) {
    console.log(`- ${slug}: already up to date`);
    continue;
  }
  changedPages++;
  console.log(`${DRY ? "~" : "+"} ${slug}:\n    ${log.join("\n    ")}`);
  if (!DRY) {
    await payload.update({
      collection: "pages",
      id: doc.id,
      data: { layout: layout as never, _status: "published" },
      overrideAccess: true,
    });
  }
}

console.log(`${DRY ? "would update" : "updated"} ${changedPages} page(s)`);
process.exit(0);
