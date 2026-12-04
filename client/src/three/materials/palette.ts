import { Color } from "three";

/** Brand palette as linear THREE colors, shared by every material. */
export const palette = {
  space: new Color("#080E1D"),
  navy: new Color("#101C35"),
  electric: new Color("#246BCE"),
  cyan: new Color("#19D9D0"),
  ice: new Color("#B6D8FF"),
  stellar: new Color("#F2F5FA"),
  charcoal: new Color("#17191C"),
} as const;
