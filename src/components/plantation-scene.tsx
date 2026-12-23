/**
 * Illustration: planters standing in a hévéa plantation.
 *
 * The general scene, worn by the activities index — a page that covers four
 * different modules and so wants the subject at its broadest: the plantation
 * and the people in it, not one task being carried out. The narrower scene for
 * the plantation menu is `ReleveScene`.
 *
 * Vector rather than a photograph. A bitmap of this size would ship at a few
 * hundred kilobytes per density, could not follow the colour scheme, and — more
 * to the point — would put identifiable people in the product shell, which is
 * not something a field app should do with growers' likenesses. Everything here
 * is drawn, so it scales to any tablet without a second asset.
 *
 * The planes behind the figures live in `scene-backdrop`; what follows is only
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
  type TrunkRow,
} from './scene-backdrop';

/** The line the figures stand on. */
const GROUND_Y = 176;

const FAR_TRUNKS: TrunkRow = [
  [22, 0],
  [48, 6],
  [124, -4],
  [150, 4],
  [206, -2],
  [240, 8],
  [274, 2],
  [332, -6],
];
const MID_TRUNKS: TrunkRow = [
  [60, 4],
  [96, -3],
  [168, 6],
  [214, 0],
  [288, 5],
  [326, -4],
];

const GRASS: GrassTufts = [
  ['M-4 208 C18 194 44 188 66 194 C48 206 22 212 -4 208 Z', 0.9],
  ['M364 208 C342 192 312 186 288 193 C308 206 336 212 364 208 Z', 0.9],
  ['M160 200 C168 190 176 186 184 188 C178 194 172 200 170 206 Z', 0.75],
];

type PlanterProps = {
  /** Ground position. The figure is drawn from its feet up. */
  x: number;
  /** Perspective: the nearer the figure, the larger. */
  scale: number;
  skin: string;
  shirt: string;
  trousers: string;
  /** A straw hat replaces the hair, as it does in the field. */
  hat?: string;
  /** What the figure is doing, which is all that separates the three. */
  holding?: 'clipboard' | 'bag' | 'pointing';
  accessory: string;
};

/**
 * One planter, drawn in a local frame whose origin is between the feet — so a
 * figure is placed by its ground contact point and never has to be re-measured
 * when it is scaled.
 */
function Planter({ x, scale, skin, shirt, trousers, hat, holding, accessory }: PlanterProps) {
  const isPointing = holding === 'pointing';

  return (
    <G transform={`translate(${x} ${GROUND_Y}) scale(${scale})`}>
      <Rect x={-7} y={-28} width={5.6} height={28} rx={2.4} fill={trousers} />
      <Rect x={1.4} y={-28} width={5.6} height={28} rx={2.4} fill={trousers} />
      <Ellipse cx={-4.2} cy={-0.6} rx={4.6} ry={2.4} fill={trousers} />
      <Ellipse cx={4.2} cy={-0.6} rx={4.6} ry={2.4} fill={trousers} />

      <Path d="M-9 -27 L-9 -44 A9 9 0 0 1 9 -44 L9 -27 Z" fill={shirt} />

      {/* Arms sit on top of the torso as strokes: at this size a modelled arm
          is three points wide and just reads as noise. */}
      <Path
        d="M-8.4 -42 L-11.8 -30"
        stroke={shirt}
        strokeWidth={5.4}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={isPointing ? 'M8.4 -42 L15.5 -49' : 'M8.4 -42 L11.8 -31'}
        stroke={shirt}
        strokeWidth={5.4}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={isPointing ? 16.6 : 12.4} cy={isPointing ? -50.2 : -30.4} r={2.4} fill={skin} />
      <Circle cx={-12.4} cy={-29.4} r={2.4} fill={skin} />

      {holding === 'clipboard' && (
        <G transform="translate(9 -40) rotate(-8)">
          <Rect width={11} height={14} rx={1.6} fill={accessory} />
          <Rect x={3.4} y={-1.4} width={4.2} height={2.8} rx={1.2} fill={trousers} />
        </G>
      )}

      {holding === 'bag' && (
        <>
          <Path
            d="M-7.5 -45 L7 -30"
            stroke={accessory}
            strokeWidth={2.6}
            strokeLinecap="round"
            fill="none"
          />
          <Rect x={4} y={-31} width={11} height={10} rx={2.4} fill={accessory} />
        </>
      )}

      <Rect x={-2.6} y={-53} width={5.2} height={8} fill={skin} />
      <Circle cx={0} cy={-58} r={6.8} fill={skin} />

      {hat ? (
        <>
          <Path d="M-7.4 -62.4 A7.4 7.4 0 0 1 7.4 -62.4 Z" fill={hat} />
          <Ellipse cx={0} cy={-62.4} rx={12.6} ry={3.6} fill={hat} />
        </>
      ) : (
        <Path
          d="M-6.8 -59.2 A6.8 6.8 0 0 1 6.8 -59.2 C4 -62.6 -4 -62.6 -6.8 -59.2 Z"
          fill="#241A14"
        />
      )}
    </G>
  );
}

type PlantationSceneProps = {
  style?: StyleProp<ViewStyle>;
  /**
   * Darkens the bottom edge so a caption can be laid over the illustration.
   * Off when the scene stands alone.
   */
  scrim?: boolean;
};

export function PlantationScene({ style, scrim = true }: PlantationSceneProps) {
  const palette = useScenePalette();

  return (
    <View
      style={style}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Illustration : des planteurs dans une plantation d'hévéas">
      <SceneCanvas>
        <SceneBackdrop
          palette={palette}
          sun={[300, 44]}
          farTrunks={FAR_TRUNKS}
          // Held higher than in the other scene: the caption corner here has a
          // tapped trunk standing in it, so there is nothing to keep quiet.
          farTrunkOpacity={0.75}
          midTrunks={MID_TRUNKS}
          midTrunkTop={104}
          midTrunkHeight={66}
          crownY={102}
        />

        {/* Left foreground trunk, carrying the tapping detail: two spiral cuts,
            the channel joining them, the spout, and the cup. This is the one
            piece of the drawing that says hévéa rather than forest. */}
        <Path
          d="M84 -4 C82 60 82 110 86 186 L108 186 C106 110 106 58 104 -4 Z"
          fill={palette.trunkFore}
        />
        <Path
          d="M99 -4 C101 60 101 120 103 186 L108 186 C106 110 106 58 104 -4 Z"
          fill={palette.trunkShade}
          opacity={0.55}
        />
        <Path
          d="M85 96 C92 104 100 106 106 107"
          stroke={palette.trunkCut}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M85 116 C92 124 100 126 106 127"
          stroke={palette.trunkCut}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M106 127 C107.4 134 107.4 140 106.4 146"
          stroke={palette.trunkCut}
          strokeWidth={2.4}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M103 145 L112 149"
          stroke={palette.trunkCut}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path d="M104 150 H120 L116.8 165 H107.2 Z" fill={palette.cup} />
        <Ellipse cx={112} cy={150} rx={8} ry={2.3} fill={palette.cupRim} />
        <Ellipse cx={112} cy={150.4} rx={5.8} ry={1.6} fill={palette.latex} />

        {/* Right foreground trunk, cropped by the frame — it closes the
            composition without competing with the tapped one. */}
        <Path
          d="M312 -4 C310 60 310 120 314 184 L336 184 C332 110 332 58 330 -4 Z"
          fill={palette.trunkFore}
        />
        <Path
          d="M326 -4 C328 60 328 120 330 184 L336 184 C332 110 332 58 330 -4 Z"
          fill={palette.trunkShade}
          opacity={0.55}
        />
        <Path d="M330 150 H346 L342.8 164 H333.2 Z" fill={palette.cup} />
        <Ellipse cx={338} cy={150} rx={8} ry={2.3} fill={palette.cupRim} />
        <Ellipse cx={338} cy={150.4} rx={5.8} ry={1.6} fill={palette.latex} />

        {/* The three figures, near-to-far left to right so the scaling reads as
            depth: an instructor pointing up into the crown, the SYSDE agent
            with a clipboard, and a grower with his bag. */}
        <Planter
          x={178}
          scale={0.86}
          skin="#8A5433"
          shirt="#F0E9D8"
          trousers="#37455A"
          hat="#E6C68A"
          holding="pointing"
          accessory="#E6C68A"
        />
        <Planter
          x={226}
          scale={1}
          skin="#7A4527"
          shirt="#3E9C55"
          trousers="#2F3B47"
          holding="clipboard"
          accessory="#F4F1E6"
        />
        <Planter
          x={276}
          scale={1.12}
          skin="#94623C"
          shirt="#4E7FBF"
          trousers="#2B3542"
          holding="bag"
          accessory="#C05A4A"
        />

        <SceneCanopy palette={palette} />
        <SceneGrass palette={palette} tufts={GRASS} />
        {scrim && <SceneScrim palette={palette} mid={0.42} bottom={0.88} />}
      </SceneCanvas>
    </View>
  );
}
