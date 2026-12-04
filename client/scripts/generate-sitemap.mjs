/**
 * Writes public/sitemap.xml. Static routes now; in Phase 6 it also fetches published slugs
 * (members, events, projects, articles) from the API: placeholder content is never indexed.
 * Usage: SITE_URL=https://example.org node scripts/generate-sitemap.mjs
 */
import { writeFileSync } from "node:fs";

const SITE = (process.env.SITE_URL || process.env.VITE_SITE_URL || "http://localhost:5173").replace(/\/$/, "");
const routes = ["/", "/about", "/team", "/experiences", "/projects", "/impact", "/journal", "/partners", "/join", "/contact"];
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE}${r}</loc><lastmod>${today}</lastmod><changefreq>${r === "/" ? "weekly" : "monthly"}</changefreq><priority>${r === "/" ? "1.0" : "0.7"}</priority></url>`).join("\n")}
</urlset>
`;
writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml written with ${routes.length} URLs for ${SITE}`);
