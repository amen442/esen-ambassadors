import { useEffect, useMemo, useRef } from "react";
import { InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry } from "three";
import { palette } from "../materials/palette";
import { ease, portalState, range } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

const dummy = new Object3D();
// Orbits that trace the architecture: frame inlays, inner teeth, outer ring.
const PATHS = [
  { r: 3.68, n: 6, speed: 0.35, z: 0.36 },
  { r: 3.06, n: 5, speed: -0.6, z: 0.1 },
  { r: 4.25, n: 4, speed: 0.18, z: 0 },
  { r: 2.55, n: 3, speed: 0.9, z: 0 },
];

/** Moving light elements: bright particles circulating along the gate, feeding the bloom pass. */
export default function LightRunners() {
  const mesh = useRef<InstancedMesh>(null);
  const total = PATHS.reduce((a, p) => a + p.n, 0);
  const res = useMemo(() => ({ geo: new SphereGeometry(0.045, 10, 8), mat: new MeshBasicMaterial({ color: palette.cyan.clone().multiplyScalar(5), toneMapped: false }) }), []);
  useEffect(() => () => {
    res.geo.dispose();
    res.mat.dispose();
  }, [res]);

  useSceneFrame((t) => {
    const on = ease.outCubic(range(portalState.intro, 0.55, 1)) * (1 + portalState.charge);
    let i = 0;
    PATHS.forEach((p) => {
      for (let k = 0; k < p.n; k++) {
        const a = (k / p.n) * Math.PI * 2 + t * p.speed * (1 + portalState.charge);
        dummy.position.set(Math.cos(a) * p.r, Math.sin(a) * p.r, p.z);
        dummy.scale.set(on * 2.6, on, on); // stretched along x, then rotated to the tangent: a streak
        dummy.rotation.set(0, 0, a + Math.PI / 2);
        dummy.updateMatrix();
        mesh.current!.setMatrixAt(i++, dummy.matrix);
      }
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[res.geo, res.mat, total]} frustumCulled={false} />;
}
