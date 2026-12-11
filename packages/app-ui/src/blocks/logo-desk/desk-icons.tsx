import type { ReactNode } from 'react';
import {
  DownloadGlyph,
  MenuGlyph,
  ReturnGlyph,
  SparklesGlyph,
  StoreGlyph,
  SwapGlyph,
} from '../../internal/glyphs';
import type { IconRenderProps } from '../../internal/icon';
import { vectorGlyph, type IconNode } from '../../internal/vector-glyph';

const MAXIMIZE: IconNode = [
  ['path', { d: 'M15 3h6v6' }],
  ['path', { d: 'm21 3-7 7' }],
  ['path', { d: 'm3 21 7-7' }],
  ['path', { d: 'M9 21H3v-6' }],
];

const ROTATE_CW: IconNode = [
  ['path', { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' }],
  ['path', { d: 'M21 3v5h-5' }],
];

const APPROX: IconNode = [
  ['path', { d: 'M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0' }],
  ['path', { d: 'M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0' }],
];

const BAG: IconNode = [
  ['path', { d: 'M16 10a4 4 0 0 1-8 0' }],
  ['path', { d: 'M3.103 6.034h17.794' }],
  [
    'path',
    {
      d: 'M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z',
    },
  ],
];

const CHEVRON_LEFT: IconNode = [['path', { d: 'm15 18-6-6 6-6' }]];

const CHECK_LINE: IconNode = [['path', { d: 'M20 6 9 17l-5-5' }]];

const X_LINE: IconNode = [
  ['path', { d: 'M18 6 6 18' }],
  ['path', { d: 'm6 6 12 12' }],
];

const PIN: IconNode = [
  ['path', { d: 'M12 17v5' }],
  [
    'path',
    {
      d: 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
    },
  ],
];

const MINUS: IconNode = [['path', { d: 'M5 12h14' }]];

const PLUS: IconNode = [
  ['path', { d: 'M5 12h14' }],
  ['path', { d: 'M12 5v14' }],
];

const MOVE_RIGHT: IconNode = [
  ['path', { d: 'M18 8L22 12L18 16' }],
  ['path', { d: 'M2 12H22' }],
];

const SHUFFLE: IconNode = [
  ['path', { d: 'm18 14 4 4-4 4' }],
  ['path', { d: 'm18 2 4 4-4 4' }],
  [
    'path',
    { d: 'M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22' },
  ],
  ['path', { d: 'M2 6h1.972a4 4 0 0 1 3.258 1.7l.686 1.11' }],
  ['path', { d: 'M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45' }],
];

const MINIMIZE: IconNode = [
  ['path', { d: 'm14 10 7-7' }],
  ['path', { d: 'M20 10h-6V4' }],
  ['path', { d: 'm3 21 7-7' }],
  ['path', { d: 'M4 14h6v6' }],
];

const SLIDERS: IconNode = [
  ['path', { d: 'M10 5H3' }],
  ['path', { d: 'M12 19H3' }],
  ['path', { d: 'M14 3v4' }],
  ['path', { d: 'M16 17v4' }],
  ['path', { d: 'M21 12h-9' }],
  ['path', { d: 'M21 19h-5' }],
  ['path', { d: 'M21 5h-7' }],
  ['path', { d: 'M8 10v4' }],
  ['path', { d: 'M8 12H3' }],
];

const MaximizeGlyph = vectorGlyph(MAXIMIZE);
const ShuffleGlyph = vectorGlyph(SHUFFLE);
const MinimizeGlyph = vectorGlyph(MINIMIZE);
const SlidersGlyph = vectorGlyph(SLIDERS);
const PinGlyph = vectorGlyph(PIN);
const MinusLineGlyph = vectorGlyph(MINUS);
const PlusLineGlyph = vectorGlyph(PLUS);
const MoveRightGlyph = vectorGlyph(MOVE_RIGHT);
const RotateGlyph = vectorGlyph(ROTATE_CW);
const ApproxGlyph = vectorGlyph(APPROX);
const BagGlyph = vectorGlyph(BAG);
const BackLineGlyph = vectorGlyph(CHEVRON_LEFT);
const CheckLineGlyph = vectorGlyph(CHECK_LINE);
const CloseLineGlyph = vectorGlyph(X_LINE);

export type DeskIcon =
  | 'close'
  | 'back'
  | 'expand'
  | 'check'
  | 'sparkles'
  | 'again'
  | 'swap'
  | 'similar'
  | 'undo'
  | 'download'
  | 'menu'
  | 'bag'
  | 'store'
  | 'pin'
  | 'minus'
  | 'plus'
  | 'arrow'
  | 'shuffle'
  | 'shrink'
  | 'sliders';

const GLYPHS: Record<DeskIcon, (props: IconRenderProps) => ReactNode> = {
  close: CloseLineGlyph,
  back: BackLineGlyph,
  expand: MaximizeGlyph,
  check: CheckLineGlyph,
  sparkles: SparklesGlyph,
  again: RotateGlyph,
  swap: SwapGlyph,
  similar: ApproxGlyph,
  undo: ReturnGlyph,
  download: DownloadGlyph,
  menu: MenuGlyph,
  bag: BagGlyph,
  store: StoreGlyph,
  pin: PinGlyph,
  minus: MinusLineGlyph,
  plus: PlusLineGlyph,
  arrow: MoveRightGlyph,
  shuffle: ShuffleGlyph,
  shrink: MinimizeGlyph,
  sliders: SlidersGlyph,
};

export function DeskGlyph({
  icon,
  color,
  size,
}: {
  icon: DeskIcon;
  color: string;
  size: number;
}) {
  const Glyph = GLYPHS[icon];
  return <Glyph color={color} size={size} />;
}
