/**
 * The parts every illustrated banner shares.
 *
 * The scenes are one plantation seen at two moments, so they are built from the
 * same four planes — sky, the far tree line, the mid rows, the ground — and
 * differ only in what stands in front of them. That common half lives here so a
 * fix to the depth cues, to a palette or to the caption scrim lands on both
 * scenes instead of on whichever file happened to be open.
 *
 * A scene owns its own `<Svg>` and fills it in this order: `SceneBackdrop`, its
 * own foreground, `SceneCanopy`, `SceneGrass`, `SceneScrim`.
 */

import { useId } from 'react';
import Svg, { Defs, Ellipse, G, LinearGradient, Rect, Path, Stop } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const SCENE_WIDTH = 360;
export const SCENE_HEIGHT = 208;

/** Width over height. Callers size the box with this so nothing is cropped. */
export const SCENE_RATIO = SCENE_WIDTH / SCENE_HEIGHT;

/** `[x, extra height]`. The jitter is written out rather than randomised so a
 *  scene is identical on every render. */
export type TrunkRow = readonly (readonly [number, number])[];
/** `[path, opacity]`. */
export type GrassTufts = readonly (readonly [string, number])[];

export type Palette = {
  skyTop: string;
  skyBottom: string;
  sun: string;
  sunGlow: string;
  haze: string;
  hazeOpacity: number;
  canopyFar: string;
  canopyMid: string;
  /** Crowns of the mid row, one tone off the mass behind them so the trees in
   *  that row separate from it instead of dissolving into it. */
  canopyRow: string;
  /** The overhead canopy. Lives in the theme rather than here, because the app
   *  header is painted with it — see `Colors.light.canopy`. */
  canopyNear: string;
  trunkFar: string;
  trunkMid: string;
  trunkFore: string;
  trunkShade: string;
  /** Near edge of a foreground trunk, where it faces the sun. */
  trunkLit: string;
  trunkCut: string;
  groundMid: string;
  groundFore: string;
  grass: string;
  cup: string;
  cupRim: string;
  /** Bright, and well clear of `cup` — a white cup holding white latex is just
   *  a white cup. The real ones are dark plastic for exactly this reason. */
  latex: string;
  spout: string;
  device: string;
  deviceEdge: string;
  /** The agent's shirt, and the tone his arms are drawn in. In the palette
   *  rather than hard-coded with the rest of him because it is the one large
   *  light mass on the figure: left at its daylight value it is the brightest
   *  thing in the night scene by a wide margin, and the eye goes to a shirt
   *  instead of to what he is doing. */
  agentShirt: string;
  agentShirtShade: string;
  scrim: string;
};

/**
 * Two hand-tuned palettes rather than one run through an opacity filter: a
 * daylight scene dimmed uniformly turns muddy, because the sky has to fall much
 * further than the foliage for the result to still read as light on leaves.
 */
export const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    skyTop: '#CFE9D6',
    skyBottom: '#F2FAEE',
    sun: '#FFEDB4',
    sunGlow: '#FFF6D6',
    haze: '#FFFFFF',
    hazeOpacity: 0.36,
    canopyFar: '#BCDCBB',
    canopyMid: '#8FC894',
    canopyRow: '#6FB47C',
    canopyNear: Colors.light.canopy,
    trunkFar: '#C3B2A0',
    trunkMid: '#A28C76',
    trunkFore: '#8B735A',
    trunkShade: '#6D5943',
    trunkLit: '#A98C6D',
    trunkCut: '#5A4634',
    groundMid: '#D9E8C6',
    groundFore: '#C0D8A9',
    grass: '#8FBE79',
    cup: '#C9B79C',
    cupRim: '#B9A78C',
    latex: '#FCFBF5',
    spout: '#7E736A',
    device: '#2E3A45',
    deviceEdge: '#5A6C7A',
    agentShirt: '#EFE8D6',
    agentShirtShade: '#DCD3BC',
    scrim: '#0B2E13',
  },
  dark: {
    skyTop: '#14352A',
    skyBottom: '#0D2119',
    sun: '#47593C',
    sunGlow: '#2C3F2E',
    haze: '#7FA98C',
    hazeOpacity: 0.13,
    canopyFar: '#17362A',
    canopyMid: '#1D4531',
    canopyRow: '#255A3C',
    canopyNear: Colors.dark.canopy,
    trunkFar: '#3A3128',
    trunkMid: '#463A2E',
    trunkFore: '#524335',
    trunkShade: '#3A2F25',
    trunkLit: '#63513F',
    trunkCut: '#2A2119',
    groundMid: '#1B3A25',
    groundFore: '#152E1D',
    grass: '#2D5A38',
    cup: '#6A5B4A',
    cupRim: '#55483A',
    latex: '#DEDBD0',
    spout: '#4E463F',
    device: '#161D23',
    deviceEdge: '#39464F',
    agentShirt: '#B9B2A0',
    agentShirtShade: '#9E9786',
    scrim: '#04140A',
  },
};

export function useScenePalette() {
  const scheme = useColorScheme();

  return PALETTES[scheme === 'dark' ? 'dark' : 'light'];
}

/**
 * The overhead canopy is a solid band scalloped by these ellipses,
 * `[cx, cy, rx, ry]`. Every one of them reaches above the band's lower edge, so
 * they merge into a single leafy silhouette instead of floating under it.
 */
const CANOPY_LEAVES = [
  [20, 20, 36, 19],
  [88, 15, 30, 15],
  [150, 23, 38, 20],
  [215, 14, 28, 14],
  [272, 22, 36, 18],
  [336, 17, 32, 16],
] as const;
/** Depth of the solid part of that band. */
const CANOPY_BAND = 24;

type SceneBackdropProps = {
  palette: Palette;
  /** `[cx, cy]`. Each scene puts it where its own foreground leaves room. */
  sun: readonly [number, number];
  farTrunks: TrunkRow;
  /**
   * How hard the bare far trunks are drawn. A scene whose caption sits over
   * empty ground holds them back; one with a foreground trunk in that corner
   * does not have to.
   */
  farTrunkOpacity: number;
  midTrunks: TrunkRow;
  /** Top of a mid-row trunk, and so how tall those trees stand. The scene with
   *  a large figure in it raises them, or the figure out-tops the plantation. */
  midTrunkTop: number;
  midTrunkHeight: number;
  crownY: number;
};

/**
 * Sky, sun, the far tree line, the horizon haze, the mid rows and the ground —
 * everything behind the figures, in back-to-front order.
 */
export function SceneBackdrop({
  palette,
  sun,
  farTrunks,
  farTrunkOpacity,
  midTrunks,
  midTrunkTop,
  midTrunkHeight,
  crownY,
}: SceneBackdropProps) {
  // Gradient ids are global to the SVG document, so two scenes on one screen
  // would otherwise resolve to whichever mounted last.
  const skyId = `scene-sky-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [sunX, sunY] = sun;

  return (
    <G>
      <Defs>
        <LinearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.skyTop} />
          <Stop offset="1" stopColor={palette.skyBottom} />
        </LinearGradient>
      </Defs>

      <Rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill={`url(#${skyId})`} />
      <Ellipse cx={sunX} cy={sunY} rx={30} ry={30} fill={palette.sunGlow} opacity={0.45} />
      <Ellipse cx={sunX} cy={sunY} rx={17} ry={17} fill={palette.sun} />

      {/* Far tree line: one silhouette mass, then the trunks in front of it,
          which is cheaper and steadier than drawing thirty little trees. */}
      <Path
        d="M0 120 C26 100 50 108 76 98 C104 87 126 106 156 99 C186 92 206 108 236 99 C264 90 292 106 320 96 C338 90 350 100 360 96 L360 168 L0 168 Z"
        fill={palette.canopyFar}
      />
      {farTrunks.map(([x, extra]) => (
        <Rect
          key={x}
          x={x}
          y={110 - extra}
          width={3.4}
          height={48 + extra}
          fill={palette.trunkFar}
          opacity={farTrunkOpacity}
        />
      ))}

      {/* Haze along the horizon: the single cheapest cue that the far rows are
          far. Without it the two tree lines flatten into one. */}
      <Ellipse
        cx={180}
        cy={148}
        rx={215}
        ry={30}
        fill={palette.haze}
        opacity={palette.hazeOpacity}
      />

      <Path
        d="M0 132 C40 118 76 130 110 122 C150 112 186 128 224 120 C262 112 300 126 360 116 L360 178 L0 178 Z"
        fill={palette.canopyMid}
      />
      {midTrunks.map(([x, extra]) => (
        <Rect
          key={x}
          x={x}
          y={midTrunkTop - extra}
          width={5.2}
          height={midTrunkHeight + extra}
          fill={palette.trunkMid}
        />
      ))}
      {/* Crowns after every trunk in the row, so each one covers its own trunk
          top and the neighbouring foliage overlaps it in turn. */}
      {midTrunks.map(([x, extra]) => (
        <Ellipse key={x} cx={x + 2.6} cy={crownY - extra} rx={17} ry={11} fill={palette.canopyRow} />
      ))}

      <Path
        d="M0 152 C70 144 130 158 200 150 C262 143 316 154 360 148 L360 208 L0 208 Z"
        fill={palette.groundMid}
      />
      <Path
        d="M0 182 C64 174 132 188 210 180 C274 173 322 184 360 180 L360 208 L0 208 Z"
        fill={palette.groundFore}
      />
    </G>
  );
}

/**
 * The overhead canopy. Drawn after the foreground so the leaves close over the
 * trunks; it also caps the sky, which otherwise reads as open field.
 */
export function SceneCanopy({ palette }: { palette: Palette }) {
  return (
    <G>
      <Rect x={-2} y={-4} width={SCENE_WIDTH + 4} height={CANOPY_BAND} fill={palette.canopyNear} />
      {CANOPY_LEAVES.map(([cx, cy, rx, ry]) => (
        <Ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill={palette.canopyNear} />
      ))}
    </G>
  );
}

/** Grass at the very front, overlapping feet and trunk bases so they stand in
 *  the plantation rather than on top of it. */
export function SceneGrass({ palette, tufts }: { palette: Palette; tufts: GrassTufts }) {
  return (
    <G>
      {tufts.map(([d, opacity]) => (
        <Path key={d} d={d} fill={palette.grass} opacity={opacity} />
      ))}
    </G>
  );
}

/**
 * Darkens the bottom edge so a caption can be laid over the illustration.
 *
 * How far it goes is the scene's call, and it is a real trade: every point of
 * scrim buys contrast for the title and takes it from whatever is drawn in the
 * bottom half. A scene that keeps its caption corner empty needs much less of
 * it than one with a tapped trunk standing there.
 */
export function SceneScrim({
  palette,
  mid,
  bottom,
}: {
  palette: Palette;
  mid: number;
  bottom: number;
}) {
  const scrimId = `scene-scrim-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <G>
      <Defs>
        <LinearGradient id={scrimId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.scrim} stopOpacity={0} />
          <Stop offset="0.5" stopColor={palette.scrim} stopOpacity={mid} />
          <Stop offset="1" stopColor={palette.scrim} stopOpacity={bottom} />
        </LinearGradient>
      </Defs>
      <Rect
        y={SCENE_HEIGHT * 0.4}
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT * 0.6}
        fill={`url(#${scrimId})`}
      />
    </G>
  );
}

/** The `<Svg>` every scene draws into, sized to the scene's own ratio. */
export function SceneCanvas({ children }: { children: React.ReactNode }) {
  return (
    <Svg
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      width="100%"
      height="100%"
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      // The box is sized to the scene's own ratio, so this only ever trims a
      // point or two of rounding — but it guarantees no background band opens
      // at an edge when it does.
      preserveAspectRatio="xMidYMid slice">
      {children}
    </Svg>
  );
}
