/**
 * Trifoliate hévéa leaf, drawn in a 100×100 viewBox.
 *
 * Traced from assets/images/hevea.jpg: three obovate leaflets — widest past
 * the middle, tapering to a narrow base and drawn out to an acuminate tip —
 * fanning from a single petiole, each carrying a strong midrib with pinnate
 * lateral veins.
 *
 * Shared by the animated brand mark and the static corner decorations so the
 * whole app speaks one leaf shape. Stroke lengths are hand-measured
 * approximations used as dash patterns when the mark draws itself; erring
 * slightly long only makes a stroke finish a touch early, which is invisible.
 */

export const LEAF_VIEWBOX = 100;

/** Where the three leaflets meet the petiole; also their rotation origin. */
export const FORK_X = 50;
export const FORK_Y = 62;

export const STEM_D = 'M 50 96 C 50.5 86 49.5 72 50 62';
export const STEM_LENGTH = 36;

export const BLADE_D =
  'M 50 62 C 45 56 39 45 38 33 C 37 22 43 11 50 4 C 57 11 63 22 62 33 C 61 45 55 56 50 62 Z';
export const BLADE_LENGTH = 138;

export const MIDRIB_D = 'M 50 60 C 50.5 48 49.5 24 50 8';
export const MIDRIB_LENGTH = 54;

/**
 * Four pairs of lateral veins as one multi-subpath. The photo carries far
 * more, but past four they turn to mud at the sizes this renders at. Ordered
 * base-to-tip so the dash pattern draws them growing outward.
 */
export const VEINS_D = [
  'M 50 48 Q 46 46 41 42',
  'M 50 48 Q 54 46 59 42',
  'M 50 38 Q 45.5 36 39.5 32',
  'M 50 38 Q 54.5 36 60.5 32',
  'M 50 28 Q 46 25.5 41 23',
  'M 50 28 Q 54 25.5 59 23',
  'M 50 19 Q 47 17 44 15',
  'M 50 19 Q 53 17 56 15',
].join(' ');
export const VEINS_LENGTH = 88;

export const STEM_WIDTH = 3;
export const BLADE_WIDTH = 3;
export const MIDRIB_WIDTH = 2;
export const VEIN_WIDTH = 1.1;

/** The three leaflets, fanned around the fork where they meet the petiole. */
export const LEAFLETS = [
  { key: 'left', rotation: -45, scale: 0.92 },
  { key: 'center', rotation: 0, scale: 1 },
  { key: 'right', rotation: 45, scale: 0.92 },
] as const;

export type LeafletKey = (typeof LEAFLETS)[number]['key'];
