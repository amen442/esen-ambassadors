/** CSS-only atmosphere: shown while the WebGL chunk loads and as the permanent fallback. */
export default function StaticBackdrop() {
  return (
    <div className="absolute inset-0 bg-space">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_70%_35%,rgb(36_107_206/0.22),transparent_70%),radial-gradient(ellipse_40%_35%_at_15%_85%,rgb(25_217_208/0.08),transparent_70%)]" />
      <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(182_216_255/0.5)_1px,transparent_1px)] [background-size:120px_120px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]" />
    </div>
  );
}
