// New studio address and contact numbers (2026-12-08):
//   Plot no 6/2, Wave City, Ghaziabad, Uttar Pradesh 201015
//   Phone +91 84680 73310 · WhatsApp +91 93159 03351 · info@hause.co.in
//
//   DRY_RUN=1 npx payload run scripts/update-contact-2026-12.ts
//   npx payload run scripts/update-contact-2026-12.ts
//
// Needs migration 20261208_163123_contact_whatsapp (the whatsapp columns).
// Sets values outright, so a re-run is a no-op. CTA banners carry no contact
// text of their own and fall back to the component defaults, updated in code.

import { getPayload } from "payload";
import config from "../src/payload.config";

const DRY = process.env.DRY_RUN === "1";
const PHONE = "+91 84680 73310";
const WHATSAPP = "+91 93159 03351";
const EMAIL = "info@hause.co.in";
const ADDRESS_LINE = "Plot no 6/2, Wave City, Ghaziabad, Uttar Pradesh 201015";
const MAPS = "https://maps.google.com/?q=Plot+6%2F2+Wave+City+Ghaziabad+201015";
const OLD_ADDRESS = /2nd A 255 Nehru Nagar,?\s*Ghaziabad,?\s*201001,?\s*(U\.P\.|Uttar Pradesh)/;

type Row = Record<string, unknown>;
const payload = await getPayload({ config });
const changes: string[] = [];
const set = (o: Row, k: string, v: unknown, label: string) => {
  if (JSON.stringify(o[k] ?? null) === JSON.stringify(v)) return;
  changes.push(`${label}: ${JSON.stringify(o[k] ?? null)} -> ${JSON.stringify(v)}`);
  o[k] = v;
};

// Pages: contact details block, studio banners
const { docs } = await payload.find({ collection: "pages", limit: 200, depth: 0, draft: false, overrideAccess: true });
for (const doc of docs as unknown as Row[]) {
  const layout = structuredClone(doc.layout) as Row[];
  const before = changes.length;
  for (const b of layout) {
    if (b.blockType === "contactDetails") {
      set(b, "phone", PHONE, `${doc.slug} contact phone`);
      set(b, "whatsapp", WHATSAPP, `${doc.slug} contact whatsapp`);
      set(b, "email", EMAIL, `${doc.slug} contact email`);
      set(b, "address", "Plot no 6/2, Wave City,\nGhaziabad, Uttar Pradesh 201015", `${doc.slug} contact address`);
      if (typeof b.body === "string" && b.body.includes("visit our studio in Ghaziabad"))
        set(b, "body", b.body.replace("Reach out by phone, email, or visit our studio in Ghaziabad.",
          "Reach out by phone, WhatsApp or email, or visit our studio in Wave City, Ghaziabad."), `${doc.slug} contact body`);
    }
    if (b.blockType === "promoBanner") {
      if (typeof b.ctaHref === "string" && b.ctaHref.includes("maps.google.com")) set(b, "ctaHref", MAPS, `${doc.slug} studio map link`);
      if (typeof b.body === "string" && OLD_ADDRESS.test(b.body)) set(b, "body", b.body.replace(OLD_ADDRESS, `${ADDRESS_LINE}.`), `${doc.slug} studio banner text`);
    }
  }
  if (changes.length > before && !DRY)
    await payload.update({ collection: "pages", id: doc.id as string, data: { layout, _status: "published" } as never, overrideAccess: true });
}

// Footer contact + structured-data business details
const ss = (await payload.findGlobal({ slug: "site-settings", depth: 0, overrideAccess: true })) as unknown as Row;
const footer = structuredClone(ss.footer) as Row;
const contact = (footer.contact ?? {}) as Row;
set(contact, "address", ADDRESS_LINE, "footer address");
set(contact, "phone", PHONE, "footer phone");
set(contact, "whatsapp", WHATSAPP, "footer whatsapp");
set(contact, "email", EMAIL, "footer email");
footer.contact = contact;
const business = structuredClone(ss.business ?? {}) as Row;
set(business, "telephone", PHONE, "business telephone");
set(business, "email", EMAIL, "business email");
set(business, "streetAddress", "Plot no 6/2, Wave City", "business street");
set(business, "locality", "Ghaziabad", "business locality");
set(business, "region", "Uttar Pradesh", "business region");
set(business, "postalCode", "201015", "business postal code");
set(business, "country", "IN", "business country");
set(business, "enabled", true, "business structured data enabled");
if (!DRY) await payload.updateGlobal({ slug: "site-settings", data: { footer, business } as never, overrideAccess: true });

console.log(changes.length ? `${DRY ? "would change" : "changed"}:\n  ${changes.join("\n  ")}` : "already up to date");
process.exit(0);
