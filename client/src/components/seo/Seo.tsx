import { useLocation } from "react-router-dom";
import { site } from "@/config/site";

type Props = { title?: string; description?: string; image?: string; type?: "website" | "article" };

/**
 * Per-page metadata. React 19 hoists <title>, <meta> and <link> into <head>.
 * Note: crawlers that don't run JS need prerendering/SSR at deploy time (planned in Phase 7).
 */
export default function Seo({ title, description = site.statement, image = "/images/og-default.png", type = "website" }: Props) {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.slogan}`;
  const url = new URL(pathname, site.url).toString();
  const img = new URL(image, site.url).toString();
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}
