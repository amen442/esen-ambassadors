import { RotateCw } from "lucide-react";
import Button from "@/components/buttons/Button";

/** Skeleton lines shown while a resource loads. */
export function LoadingState({ rows = 4, label = "Loading content" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-4 py-6">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-sm bg-gradient-to-r from-navy/70 via-navy/30 to-transparent" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry, asPage = false }: { error?: Error & { status?: number }; onRetry?: () => void; asPage?: boolean }) {
  const notFound = error?.status === 404;
  // On detail pages the error replaces the whole content, so its title becomes the page <h1>.
  const Title = asPage ? "h1" : "p";
  return (
    <div role="alert" className="border border-red-400/30 bg-red-500/[0.04] px-8 py-12 text-center">
      <Title className="font-display text-2xl text-stellar">{notFound ? "This page doesn't exist." : "Content could not be loaded."}</Title>
      <p className="mx-auto mt-3 max-w-md text-sm text-ice/60">
        {notFound ? "It may have been moved or unpublished." : "The server did not respond. Check your connection and try again."}
      </p>
      {onRetry && !notFound && (
        <div className="mt-6 flex justify-center">
          <Button variant="ghost" size="sm" onClick={onRetry}>
            <span className="inline-flex items-center gap-2"><RotateCw className="size-3.5" aria-hidden /> Retry</span>
          </Button>
        </div>
      )}
    </div>
  );
}
