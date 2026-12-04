import { useEffect, useMemo } from "react";
import { CylinderGeometry, MeshBasicMaterial, MeshStandardMaterial, TorusGeometry } from "three";
import { palette } from "../materials/palette";
import { FLOOR_Y } from "./Monoliths";

/** Stepped circular base that anchors the gate to the ground: the installation becomes a monument. */
export default function PortalDais() {
  const res = useMemo(
    () => ({
      steps: [5.6, 5.0, 4.45].map((r) => new CylinderGeometry(r, r + 0.12, 0.16, 96, 1)),
      rim: new TorusGeometry(4.47, 0.012, 8, 160),
      stone: new MeshStandardMaterial({ color: "#0c1220", metalness: 0.45, roughness: 0.62, envMapIntensity: 0.6 }),
      light: new MeshBasicMaterial({ color: palette.cyan.clone().multiplyScalar(1.4), toneMapped: false }),
    }),
    [],
  );
  useEffect(() => () => {
    res.steps.forEach((g) => g.dispose());
    res.rim.dispose();
    res.stone.dispose();
    res.light.dispose();
  }, [res]);

  return (
    <group position-y={FLOOR_Y}>
      {res.steps.map((g, i) => (
        <mesh key={i} geometry={g} material={res.stone} position-y={0.08 + i * 0.16} receiveShadow castShadow />
      ))}
      <mesh geometry={res.rim} material={res.light} rotation-x={Math.PI / 2} position-y={0.49} />
    </group>
  );
}
