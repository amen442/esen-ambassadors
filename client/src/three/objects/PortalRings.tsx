import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, TorusGeometry, type Group } from "three";
import { palette } from "../materials/palette";
import { ease, portalState, range, type DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

type RingSpec = {
  radius: number;
  tube: number;
  tilt: [number, number, number];
  spin: number; // rad/s around own axis
  wobble: number; // precession amplitude
  arc: number; // energy arc length (rad), 0 = none
  arcSpeed: number;
  studs?: number;
  openTilt: [number, number]; // extra tilt (x, y) when the portal opens
};

const RINGS: RingSpec[] = [
  { radius: 1.22, tube: 0.016, tilt: [0.42, 0.1, 0], spin: 0.32, wobble: 0.08, arc: 1.1, arcSpeed: 1.3, openTilt: [1.2, 0.2] },
  { radius: 1.6, tube: 0.05, tilt: [-0.22, 0.38, 0.4], spin: -0.18, wobble: 0.06, arc: 0.7, arcSpeed: -0.9, studs: 18, openTilt: [-0.9, 1.0] },
  { radius: 2.05, tube: 0.022, tilt: [0.12, -0.46, 1.1], spin: 0.12, wobble: 0.05, arc: 1.6, arcSpeed: 0.7, openTilt: [0.6, -1.3] },
  { radius: 2.55, tube: 0.075, tilt: [0, 0, 0], spin: -0.05, wobble: 0.025, arc: 0.45, arcSpeed: 0.35, studs: 32, openTilt: [0.25, 0.15] },
];

const dummy = new Object3D();

/** Concentric metallic rings, each carrying a travelling arc of energy. */
export default function PortalRings({ tier }: { tier: DeviceTier }) {
  const tubular = tier === "low" ? 120 : 220;
  const groups = useRef<(Group | null)[]>([]);
  const spinners = useRef<(Group | null)[]>([]);
  const arcs = useRef<(Group | null)[]>([]);

  const res = useMemo(() => {
    const metal = new MeshStandardMaterial({ color: "#c6d4ea", metalness: 1, roughness: 0.18, envMapIntensity: 1.5 });
    const dark = new MeshStandardMaterial({ color: "#2a3650", metalness: 0.95, roughness: 0.35, envMapIntensity: 1.2 });
    const energy = new MeshBasicMaterial({ color: palette.cyan.clone().multiplyScalar(4), toneMapped: false });
    const stud = new BoxGeometry(0.07, 0.16, 0.12);
    const rings = RINGS.map((r) => ({
      body: new TorusGeometry(r.radius, r.tube, 16, tubular),
      arc: r.arc > 0 ? new TorusGeometry(r.radius, r.tube * 1.35 + 0.006, 8, 64, r.arc) : null,
    }));
    return { metal, dark, energy, stud, rings };
  }, [tubular]);

  useEffect(
    () => () => {
      res.metal.dispose();
      res.dark.dispose();
      res.energy.dispose();
      res.stud.dispose();
      res.rings.forEach((r) => {
        r.body.dispose();
        r.arc?.dispose();
      });
    },
    [res],
  );

  useSceneFrame((elapsed, delta) => {
    const { intro, scroll, reduced } = portalState;
    const speed = reduced ? 0.15 : 1;
    const t = elapsed;
    const open = ease.inOutCubic(range(scroll, 0.0, 0.8));

    RINGS.forEach((spec, i) => {
      const g = groups.current[i];
      const s = spinners.current[i];
      const a = arcs.current[i];
      if (!g || !s) return;
      const k = ease.outExpo(range(intro, 0.2 + i * 0.08, 0.75 + i * 0.06));
      g.scale.setScalar(Math.max(0.0001, k) * (1 + open * (1.5 + i * 0.5)));
      g.rotation.x = spec.tilt[0] + Math.sin(t * 0.21 + i) * spec.wobble * speed + open * spec.openTilt[0] * 0.35;
      g.rotation.y = spec.tilt[1] + Math.cos(t * 0.17 + i * 2) * spec.wobble * speed + open * spec.openTilt[1] * 0.35;
      g.rotation.z = spec.tilt[2];
      s.rotation.z += delta * spec.spin * speed * (1 + portalState.charge * 1.5);
      if (a) a.rotation.z += delta * spec.arcSpeed * speed * (1 + portalState.charge * 2);
    });
  });

  return (
    <group>
      {RINGS.map((spec, i) => (
        <group key={i} ref={(el) => void (groups.current[i] = el)}>
          <group ref={(el) => void (spinners.current[i] = el)}>
            <mesh geometry={res.rings[i].body} material={i % 2 ? res.dark : res.metal} castShadow />
            {spec.studs && <Studs count={spec.studs} radius={spec.radius} geometry={res.stud} material={res.metal} />}
          </group>
          {res.rings[i].arc && (
            <group ref={(el) => void (arcs.current[i] = el)}>
              <mesh geometry={res.rings[i].arc!} material={res.energy} />
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

function Studs({ count, radius, geometry, material }: { count: number; radius: number; geometry: BoxGeometry; material: MeshStandardMaterial }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [count, radius]);
  return <instancedMesh ref={ref} args={[geometry, material, count]} />;
}
