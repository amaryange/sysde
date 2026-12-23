/**
 * Illustration: a SYSDE agent recording a hévéa plantation.
 *
 * The narrow scene, worn by the plantation menu — a page offering exactly two
 * things, recording visits and walking a perimeter, so the drawing shows the
 * recording rather than the plantation at large. The general scene is
 * `PlantationScene`.
 *
 * The composition is built around the caption laid over it by
 * `PlantationBanner`. The left third carries nothing but sky, haze and ground,
 * because that is where the eyebrow, title and hint sit; the subject — one
 * agent, and the tapping detail that is the only thing in the drawing saying
 * *hévéa* rather than *forest* — is held to the right of them, clear of the
 * text and above the scrim.
 *
 * The planes behind the agent live in `scene-backdrop`; what follows is only
 * what this scene puts in front of them.
 */

import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import {
  SceneBackdrop,
  SceneCanopy,
  SceneCanvas,
  SceneGrass,
  SceneScrim,
  useScenePalette,
  type GrassTufts,
  type Palette,
  type TrunkRow,
} from './scene-backdrop';

const FAR_TRUNKS: TrunkRow = [
  [22, 0],
  [48, 6],
  [124, -4],
  [150, 4],
  [206, -2],
  [240, 8],
  [274, 2],
];
/**
 * The mid row starts at x=148. Everything left of that is deliberately empty —
 * it is the caption's ground, and a crowned trunk there is the one thing in
 * this drawing with enough contrast to fight a title. The gap between x=178 and
 * x=248 is left open on purpose too: it is where the agent's head lands, and a
 * dark cap on a mid-green crown was unreadable.
 */
const MID_TRUNKS: TrunkRow = [
  [148, 6],
  [178, 0],
  [248, 5],
  [278, -4],
];

const GRASS: GrassTufts = [
  ['M-4 208 C18 194 44 188 66 194 C48 206 22 212 -4 208 Z', 0.9],
  ['M188 208 C198 196 214 190 228 195 C216 203 204 208 196 208 Z', 0.8],
  ['M364 208 C342 192 312 186 288 193 C308 206 336 212 364 208 Z', 0.9],
];

/** Where the agent's feet land. Well below the mid row's own base, which is
 *  what buys him the right to stand nearly as tall as those trees. */
const AGENT_GROUND_Y = 193;
const AGENT_X = 208;
/**
 * One figure at this scale rather than three at half of it. At the size this
 * banner is actually rendered, a 60-point figure loses its arms to a stroke and
 * its face to two pixels.
 */
const AGENT_SCALE = 1.5;

type FieldAgentProps = {
  /** Ground position. The figure is drawn from its feet up. */
  x: number;
  y: number;
  scale: number;
  skin: string;
  hair: string;
  shirt: string;
  /** Arms only. One tone off the torso, or the two merge into one light slab. */
  shirtShade: string;
  trousers: string;
  cap: string;
  /** Shoulder strap and the bag on the hip. */
  kit: string;
  device: string;
  deviceEdge: string;
};

/**
 * The agent, three-quarter from behind, tablet raised toward the tapped tree.
 *
 * Drawn from the back on purpose: a face at this size is two dots and a line.
 * A back view also puts the viewer behind his shoulder, reading the tree with
 * him, rather than opposite him being posed at.
 *
 * The local frame's origin is between the feet, so the figure is placed by its
 * ground contact point and never has to be re-measured when it is scaled.
 */
function FieldAgent({
  x,
  y,
  scale,
  skin,
  hair,
  shirt,
  shirtShade,
  trousers,
  cap,
  kit,
  device,
  deviceEdge,
}: FieldAgentProps) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Rect x={-7.5} y={-30} width={6} height={30} rx={2.5} fill={trousers} />
      <Rect x={1.5} y={-30} width={6} height={30} rx={2.5} fill={trousers} />
      <Ellipse cx={-4.5} cy={-0.6} rx={4.8} ry={2.5} fill={trousers} />
      <Ellipse cx={4.5} cy={-0.6} rx={4.8} ry={2.5} fill={trousers} />

      <Path d="M-9.5 -29 L-10.8 -45 A10.8 10.8 0 0 1 10.8 -45 L9.5 -29 Z" fill={shirt} />

      {/* Strap crossing the back to the bag on the right hip — worn as it is
          worn, which is most of what tells a field agent from a passer-by. */}
      <Path d="M-6.5 -46 L7 -32" stroke={kit} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Rect x={5} y={-34} width={11} height={10} rx={2.4} fill={kit} />

      {/* Arms sit on top of the torso as strokes: at this size a modelled arm
          is three points wide and just reads as noise. */}
      <Path
        d="M-10 -45 L-13.5 -33"
        stroke={shirtShade}
        strokeWidth={5.6}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={-14} cy={-31.6} r={2.5} fill={skin} />
      <Path
        d="M10 -45 L18 -51"
        stroke={shirtShade}
        strokeWidth={5.6}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={19.5} cy={-52.5} r={2.4} fill={skin} />

      {/* The tablet, seen from its back — the hand that holds it is behind it,
          which is why no fingers are drawn. */}
      <G transform="translate(15 -62) rotate(-14)">
        <Rect x={-0.7} y={-0.7} width={12.4} height={16.4} rx={2.4} fill={deviceEdge} />
        <Rect width={11} height={15} rx={2} fill={device} />
        <Circle cx={5.5} cy={3.6} r={1} fill={deviceEdge} />
      </G>

      {/* Short: it is drawn over the torso, and any longer it reads as a chin
          under what is meant to be the back of a head. */}
      <Rect x={-2.4} y={-54} width={4.8} height={5} fill={skin} />
      {/* The whole head is hair — this is the back of it. An earlier pass left a
          crescent of skin at the jaw for a three-quarter turn, and at render
          size that crescent read as a face behind a mask. The ear and the
          direction of the cap's peak carry the turn on their own. */}
      <Circle cx={0} cy={-59} r={7} fill={hair} />
      <Path d="M-7.4 -59.4 A7.4 7.4 0 0 1 7.4 -59.4 Z" fill={cap} />
      <Ellipse cx={5.2} cy={-59.4} rx={6.6} ry={2} fill={cap} />
      <Circle cx={5.8} cy={-57} r={1.8} fill={skin} />
    </G>
  );
}

/**
 * The tapped trunk: nearest plane, holding the right edge.
 *
 * Carries the whole tapping assembly at a size that survives the render — the
 * healed panel above, the live cut, the channel, the spout, a drop in flight,
 * and the cup half full. It sits above the scrim's midpoint, so none of it is
 * lost under the caption.
 */
function TappedTrunk({ palette }: { palette: Palette }) {
  return (
    <G>
      <Path
        d="M300 -4 C298 60 300 130 304 192 L348 192 C344 130 342 60 340 -4 Z"
        fill={palette.trunkFore}
      />
      <Path
        d="M332 -4 C334 60 338 130 342 192 L348 192 C344 130 342 60 340 -4 Z"
        fill={palette.trunkShade}
        opacity={0.5}
      />
      <Path
        d="M300 -4 C298 60 300 130 304 192 L309 192 C303 130 300 60 301 -4 Z"
        fill={palette.trunkLit}
        opacity={0.5}
      />

      {/* A swell where the trunk meets the ground. Two dead-parallel edges
          running straight into the grass is what makes a drawn trunk read as a
          fence post; the flare costs one path and fixes it. */}
      <Path
        d="M292 193 C298 181 306 177 316 177 C330 177 342 181 354 193 Z"
        fill={palette.trunkFore}
      />

      {/* Two striations at a whisper. Heavier, they read as the joints between
          planks rather than as bark. */}
      {['M316 26 C314 76 316 126 319 186', 'M330 16 C329 66 331 116 334 186'].map((d) => (
        <Path
          key={d}
          d={d}
          stroke={palette.trunkShade}
          strokeWidth={1.1}
          strokeLinecap="round"
          opacity={0.16}
          fill="none"
        />
      ))}

      {/* Healed panel from an earlier season, then the live cut below it. Both
          descend right to left, which is the direction they are opened and the
          reason the spout hangs on this face. */}
      <Path
        d="M342 34 C330 46 318 56 306 66"
        stroke={palette.trunkCut}
        strokeWidth={3.4}
        strokeLinecap="round"
        opacity={0.4}
        fill="none"
      />
      <Path
        d="M342 60 C330 72 318 82 306 92"
        stroke={palette.trunkCut}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M306 92 C305 100 305 106 305.5 112"
        stroke={palette.trunkCut}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M306 110 L295 116 L296.4 120 L307 114 Z" fill={palette.spout} />
      <Circle cx={296} cy={126} r={2.4} fill={palette.latex} />

      {/* Peg first, cup over it: the cup then reads as resting on something
          driven into the trunk. Hung from a wire instead, it read as a paint
          bucket with a handle. */}
      <Path
        d="M300 138 L309 138"
        stroke={palette.trunkCut}
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M278 132 H304 L300 152 H282 Z" fill={palette.cup} />
      {/* The latex is the surface seen through the rim, not a fill at the bottom
          of the cup — drawn low it read as a white cup holding a brown ring,
          which is the picture inverted. */}
      <Ellipse cx={291} cy={132} rx={13} ry={3.4} fill={palette.cupRim} />
      <Ellipse cx={291} cy={132.4} rx={10.4} ry={2.5} fill={palette.latex} />
    </G>
  );
}

type ReleveSceneProps = {
  style?: StyleProp<ViewStyle>;
  /**
   * Darkens the bottom edge so a caption can be laid over the illustration.
   * Off when the scene stands alone.
   */
  scrim?: boolean;
};

export function ReleveScene({ style, scrim = true }: ReleveSceneProps) {
  const palette = useScenePalette();

  return (
    <View
      style={style}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Illustration : un agent relève une plantation d'hévéas, devant un arbre saigné et sa tasse à latex">
      <SceneCanvas>
        <SceneBackdrop
          palette={palette}
          // Left of the tapped trunk and low enough to clear the header's canopy
          // band, so it lights the trunk's near edge instead of being hidden.
          sun={[240, 58]}
          farTrunks={FAR_TRUNKS}
          // Held back: these sit in the empty corner the caption is laid over.
          farTrunkOpacity={0.5}
          midTrunks={MID_TRUNKS}
          midTrunkTop={94}
          midTrunkHeight={76}
          crownY={92}
        />

        <FieldAgent
          x={AGENT_X}
          y={AGENT_GROUND_Y}
          scale={AGENT_SCALE}
          skin="#7A4527"
          hair="#241A14"
          shirt={palette.agentShirt}
          shirtShade={palette.agentShirtShade}
          trousers="#37455A"
          cap="#2F7D4C"
          kit="#B4562F"
          device={palette.device}
          deviceEdge={palette.deviceEdge}
        />

        <TappedTrunk palette={palette} />

        <SceneCanopy palette={palette} />
        <SceneGrass palette={palette} tufts={GRASS} />
        {/* Tops out at 0.6, where the other scene needs 0.88: white on the pale
            ground beneath this caption lands at 5.4:1, which clears the bar. The
            empty left third buys that contrast by composition, and the 0.28
            saved is what keeps the tapping detail visible. */}
        {scrim && <SceneScrim palette={palette} mid={0.26} bottom={0.6} />}
      </SceneCanvas>
    </View>
  );
}
