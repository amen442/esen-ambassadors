import type { Media } from "@/types/content";
import GenerativeArt, { type ArtVariant } from "./GenerativeArt";

type Props = { media: Media | null; seed: string | number; variant?: ArtVariant; className?: string; sizes?: string; eager?: boolean };

/** Renders an uploaded image when available, otherwise a labelled generative placeholder. */
export default function Visual({ media, seed, variant, className = "", eager = false }: Props) {
  if (media?.url) {
    return (
      <div className={`relative overflow-hidden bg-navy ${className}`}>
        <img
          src={media.url}
          alt={media.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          width={media.width}
          height={media.height}
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    );
  }
  return <GenerativeArt seed={seed} variant={variant} className={className} />;
}
