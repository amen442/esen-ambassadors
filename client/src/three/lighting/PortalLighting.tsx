import { Environment, Lightformer } from "@react-three/drei";
import { palette } from "../materials/palette";

/**
 * Lighting rig. The environment map is generated procedurally from Lightformers (rendered once,
 * no HDR file downloaded): it is what gives the metal its cinematic reflections.
 */
export default function PortalLighting({ shadows }: { shadows: boolean }) {
  return (
    <>
      <ambientLight intensity={0.12} color={palette.ice} />
      {/* Key: cold top light raking the frame */}
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.6}
        color={palette.stellar}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-6}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
      />
      {/* Rim: electric blue from behind, separates the structure from the void */}
      <directionalLight position={[-8, 3, -10]} intensity={2.4} color={palette.electric} />
      <directionalLight position={[8, -2, -6]} intensity={0.8} color={palette.cyan} />

      <Environment resolution={256} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={["#05080f"]} />
        <Lightformer form="rect" intensity={3} color={palette.stellar} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[14, 2, 1]} />
        <Lightformer form="rect" intensity={5} color={palette.electric} position={[-9, 1, -2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2.5} color={palette.ice} position={[9, 2, 3]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={4} color={palette.cyan} position={[0, 0, -8]} scale={4} />
      </Environment>
    </>
  );
}
