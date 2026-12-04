import { Bloom, EffectComposer, SMAA, Vignette } from "@react-three/postprocessing";

/**
 * Desktop-only post-processing: selective bloom (only HDR > 1 emissives glow), SMAA edge smoothing
 * (far cheaper than MSAA on a full-screen, always-on canvas) and a soft vignette.
 */
export default function PortalEffects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={1.05} radius={0.72} />
      <SMAA />
      <Vignette eskil={false} offset={0.22} darkness={0.72} />
    </EffectComposer>
  );
}
