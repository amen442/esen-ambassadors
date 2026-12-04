/**
 * Shown while the 3D chunk loads, and as the permanent stage when WebGL is unavailable.
 * Pure CSS echo of the portal: concentric rings around a glowing core.
 */
export default function PortalFallback({ loading = false }: { loading?: boolean }) {
  const rings = [92, 74, 58, 44, 33];
  return (
    <div aria-hidden className="absolute inset-0 grid place-items-center overflow-hidden bg-space">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_45%_at_50%_42%,rgb(36_107_206/0.22),transparent_70%)]" />
      <div className="relative -translate-y-[8%]" style={{ width: "min(80vh, 92vw)", aspectRatio: "1" }}>
        {rings.map((size, i) => (
          <span
            key={size}
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border ${
              i === 0 ? "border-[10px] border-ice/[0.07]" : i % 2 ? "border-electric/30" : "border-ice/20"
            } ${loading ? "animate-pulse" : ""}`}
            style={{ width: `${size}%`, height: `${size}%`, animationDelay: `${i * 180}ms` }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 size-[13%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#f2f5fa_0%,#19d9d0_35%,#246bce_70%,transparent_72%)] shadow-[0_0_120px_40px_rgb(25_217_208/0.35)]" />
      </div>
      {loading && (
        <p role="status" className="eyebrow absolute left-1/2 top-[18%] -translate-x-1/2 text-ice/50">
          Opening the portal
        </p>
      )}
    </div>
  );
}
