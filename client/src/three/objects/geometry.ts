import { ExtrudeGeometry, Shape } from "three";

/**
 * Annular sector (a slice of a thick ring) centred on angle 0, extruded in depth.
 * Building block of the monumental frame: every segment is an instance of this geometry.
 */
export function createSectorGeometry(opts: {
  inner: number;
  outer: number;
  span: number; // radians
  depth: number;
  bevel?: number;
  steps?: number;
}) {
  const { inner, outer, span, depth, bevel = 0.025, steps = 6 } = opts;
  const shape = new Shape();
  const a0 = -span / 2;
  const a1 = span / 2;
  shape.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
  shape.lineTo(Math.cos(a0) * outer, Math.sin(a0) * outer);
  for (let i = 1; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    shape.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
  }
  shape.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
  for (let i = steps - 1; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / steps;
    shape.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
  }
  const geo = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Deterministic pseudo-random generator so the composition is identical on every load. */
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
