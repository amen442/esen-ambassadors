/** Minimal loader shown while a lazy page chunk loads. */
export default function PageLoader() {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[70svh] place-items-center">
      <div className="flex items-center gap-4">
        <span className="relative block size-10">
          <span className="absolute inset-0 rounded-full border border-ice/15" />
          <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-cyan [animation-duration:1.4s]" />
          <span className="absolute inset-[38%] rounded-full bg-cyan shadow-[0_0_18px_4px_rgb(25_217_208/0.5)]" />
        </span>
        <span className="eyebrow">Loading</span>
      </div>
    </div>
  );
}
