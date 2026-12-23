/**
 * The activity icon set, drawn here rather than pulled from SF Symbols or
 * Material.
 *
 * Several of the subjects — a trainer presenting at a board, a hévéa trunk with
 * its tapping cut and latex cup, a grove — have no equivalent in either system,
 * and mixing a stock glyph with a bespoke one shows immediately: the stock ones
 * carry their own optical weight and corner radii. Drawing them all on one grid
 * is what makes a column of them read as a set.
 *
 * Shared construction, applied to every icon:
 *   - a 24×24 box with a 1.5–2.5 unit margin, so nothing touches the edge;
 *   - one stroke weight, round caps and joins;
 *   - a single tint — the same colour as the stroke at low opacity — as fill,
 *     which keeps the set flat and lets one `color` prop drive the whole thing.
 */

import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

export type ActivityIconName =
  | 'programme'
  | 'formation'
  | 'plantation'
  | 'intervention'
  | 'conformite'
  | 'verger'
  | 'rencontre';

const VIEW_BOX = 24;
const STROKE = 1.6;
/** Fill tint, held light enough that the outline still carries the shape. */
const TINT = 0.13;

type ActivityIconProps = {
  name: ActivityIconName;
  /** Rendered size in points. The geometry scales with it. */
  size?: number;
  color: string;
};

export function ActivityIcon({ name, size = 26, color }: ActivityIconProps) {
  const stroke = {
    stroke: color,
    strokeWidth: STROKE,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  const tinted = { ...stroke, fill: color, fillOpacity: TINT } as const;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}>
      {name === 'programme' && (
        <>
          {/* Calendar: body, header band, two hangers, a month of dots. */}
          <Rect x={2.8} y={4.8} width={18.4} height={16.4} rx={3.4} {...tinted} />
          <Path
            d="M2.8 9.8 V8.2 A3.4 3.4 0 0 1 6.2 4.8 H17.8 A3.4 3.4 0 0 1 21.2 8.2 V9.8 Z"
            fill={color}
            fillOpacity={0.22}
          />
          <Path d="M2.8 9.8 H21.2" {...stroke} />
          <Path d="M7.9 2.8 V6.6" {...stroke} />
          <Path d="M16.1 2.8 V6.6" {...stroke} />
          {[
            [7.9, 13.9],
            [12, 13.9],
            [16.1, 13.9],
            [7.9, 17.6],
            [12, 17.6],
          ].map(([cx, cy]) => (
            <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.05} fill={color} />
          ))}
        </>
      )}

      {name === 'formation' && (
        <>
          {/* Board on its tripod, with a rising line inside it. */}
          <Rect x={8.2} y={3} width={13} height={11} rx={2} {...tinted} />
          <Path d="M10.9 11.2 L13.6 8.2 L15.9 10.2 L19 6.4" {...stroke} />
          <Path d="M14.7 14 V16.9" {...stroke} />
          <Path d="M12 20.4 L14.7 16.9 L17.4 20.4" {...stroke} />
          {/* The trainer, one arm up on the board. */}
          <Circle cx={4.6} cy={6.4} r={2.15} {...tinted} />
          <Path d="M1.5 20.4 V12.5 A3.1 3.1 0 0 1 7.7 12.5 V20.4" {...stroke} />
          <Path d="M7.5 11.6 L10 9.5" {...stroke} />
        </>
      )}

      {name === 'plantation' && (
        <>
          {/* Hévéa: a lobed crown — a plain ellipse reads as a balloon at this
              size — over the two marks that make it a tapped rubber tree
              rather than any tree: the cut running down across the bark, and
              the cup it drains into, hung on the trunk rather than beside it
              so the two read as one object. */}
          <Path
            d="M12 1.6 A4 4 0 0 1 16 4.7 A4 4 0 0 1 17.4 12 A4.25 4.25 0 0 1 12.9 14.8 H11.1 A4.25 4.25 0 0 1 6.6 12 A4 4 0 0 1 8 4.7 A4 4 0 0 1 12 1.6 Z"
            {...tinted}
          />
          <Path d="M12 14.6 V20.8" {...stroke} />
          <Path d="M9.4 16.2 C10.5 17.1 11.2 17.5 12.1 17.7" {...stroke} strokeWidth={1.35} />
          <Path d="M11.8 17.7 H16.8 L15.9 21 H12.7 Z" {...tinted} strokeWidth={1.35} />
        </>
      )}

      {name === 'intervention' && (
        <>
          {/* Field intervention: a compact gear paired with a checked work
              order, keeping the operational and verification ideas together. */}
          <Circle cx={8.2} cy={8.2} r={4.6} {...tinted} />
          <Circle cx={8.2} cy={8.2} r={1.8} {...stroke} />
          <Path d="M8.2 1.8 V3.2 M8.2 13.2 V14.6 M1.8 8.2 H3.2 M13.2 8.2 H14.6" {...stroke} />
          <Path d="M3.7 3.7 L4.7 4.7 M11.7 11.7 L12.7 12.7 M12.7 3.7 L11.7 4.7 M4.7 11.7 L3.7 12.7" {...stroke} />
          <Rect x={10.4} y={10.4} width={11} height={11} rx={2.1} {...tinted} />
          <Path d="M13.1 15.8 L15 17.5 L18.8 13.7" {...stroke} />
        </>
      )}

      {name === 'conformite' && (
        <>
          {/* Compliance visit: clipboard with one accepted and one rejected
              checkpoint, matching the binary controls used by the app. */}
          <Rect x={4.2} y={3.8} width={15.6} height={18} rx={2.7} {...tinted} />
          <Rect x={8.1} y={1.8} width={7.8} height={4.2} rx={1.5} {...stroke} />
          <Path d="M7.4 11.5 L9 13 L12 9.8" {...stroke} />
          <Path d="M14.6 15.4 L18 18.8 M18 15.4 L14.6 18.8" {...stroke} />
        </>
      )}

      {name === 'verger' && (
        <>
          {/* A grove, set against the single tapped tree of `plantation`: the
              repetition is what carries the meaning, so the crowns stay plain
              — three lobed ones at this size collapse into mush. The row sits
              on a ground line, which is also what tells it apart from the
              cluster of heads in `rencontre`. */}
          <Ellipse cx={5.9} cy={10.2} rx={3.5} ry={3} {...tinted} />
          <Path d="M5.9 13.2 V20.6" {...stroke} />
          <Ellipse cx={18.1} cy={10.2} rx={3.5} ry={3} {...tinted} />
          <Path d="M18.1 13.2 V20.6" {...stroke} />
          <Ellipse cx={12} cy={7.6} rx={4.3} ry={3.7} {...tinted} />
          <Path d="M12 11.3 V20.6" {...stroke} />
          <Path d="M2.8 20.8 H21.2" {...stroke} />
        </>
      )}

      {name === 'rencontre' && (
        <>
          {/* Three people: two set back, one forward. The back pair stop short
              of the front figure's shoulders, so nothing shows through it. */}
          <Circle cx={5.2} cy={8.2} r={2.2} {...tinted} />
          <Path d="M1.6 16.9 A3.6 3.6 0 0 1 5.2 13.3 H5.8" {...stroke} />
          <Circle cx={18.8} cy={8.2} r={2.2} {...tinted} />
          <Path d="M22.4 16.9 A3.6 3.6 0 0 0 18.8 13.3 H18.2" {...stroke} />
          <Circle cx={12} cy={10.4} r={2.9} {...tinted} />
          <Path d="M6.7 20.6 A5.3 5.3 0 0 1 17.3 20.6 Z" {...tinted} />
        </>
      )}
    </Svg>
  );
}
