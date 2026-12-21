import { StyleSheet, View } from 'react-native';
import {
  ADD_PRODUCT,
  ALIGN,
  ALIGN_LEFT,
  ALIGN_RIGHT,
  BELL,
  BOX,
  BUCKET,
  CAMERA,
  CARD,
  CHART,
  CHECKLIST,
  CHEVRON_DOWN,
  CLOCK,
  COPY,
  CROP,
  DELETE,
  DROPLET,
  ERASER,
  BRUSH,
  EYE,
  EYE_OFF,
  FILE,
  FOCUS,
  GEAR,
  GLOBE,
  HEART,
  IMAGES,
  IMAGE_PLUS,
  LAYOUT,
  LAYOUT_GRID,
  LINK,
  MENU,
  MESSAGE,
  MOON,
  MORE,
  NOTE,
  OPEN,
  PALETTE,
  PENCIL,
  PERSON,
  PHONE,
  PICTURE,
  RECEIPT,
  RECEIVED,
  RETURN,
  SEARCH,
  SEND,
  SHARE,
  SMS,
  SPARKLES,
  SWAP,
  STAR,
  STORE,
  SUN,
  TEXT_SIZE,
  TRASH,
  FOLDER,
  FOLDER_PLUS,
  FOLDER_INPUT,
  ARCHIVE_RESTORE,
  DOWNLOAD,
  TRUCK,
  TYPE,
  USERS,
  WALLET,
  WAND,
  SLIDERS,
} from './lucide-icons';
import { vectorGlyph, type IconNode } from './vector-glyph';
import type { IconRenderProps } from './icon';
import { useTheme } from '../theme/theme-provider';
import { strokeOf } from './stroke';

export function ScanGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const arm = size * 0.3;
  const corner = (v: 'top' | 'bottom', h: 'left' | 'right') => ({
    position: 'absolute' as const,
    width: arm,
    height: arm,
    borderColor: color,
    [v]: 0,
    [h]: 0,
    [v === 'top' ? 'borderTopWidth' : 'borderBottomWidth']: stroke,
    [h === 'left' ? 'borderLeftWidth' : 'borderRightWidth']: stroke,
  });
  return (
    <View style={{ width: size, height: size }}>
      <View style={corner('top', 'left')} />
      <View style={corner('top', 'right')} />
      <View style={corner('bottom', 'left')} />
      <View style={corner('bottom', 'right')} />
      <View
        style={[
          styles.scanLine,
          {
            left: size * 0.12,
            right: size * 0.12,
            top: (size - stroke) / 2,
            height: stroke,
            borderRadius: stroke,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

export function CloseGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const bar = {
    position: 'absolute' as const,
    width: size * 0.8,
    height: stroke,
    borderRadius: stroke,
    backgroundColor: color,
    top: (size - stroke) / 2,
    left: size * 0.1,
  };
  return (
    <View style={{ width: size, height: size }}>
      <View style={[bar, { transform: [{ rotate: '45deg' }] }]} />
      <View style={[bar, { transform: [{ rotate: '-45deg' }] }]} />
    </View>
  );
}

export function CheckGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.32,
          height: size * 0.6,
          marginTop: -size * 0.12,
          borderRightWidth: stroke,
          borderBottomWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scanLine: { position: 'absolute' },
  center: { alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute' },
  open: { borderBottomWidth: 0 },
});

export function ChevronGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.42,
          marginLeft: -size * 0.16,
          borderTopWidth: stroke,
          borderRightWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

export function AlertGlyph({
  color,
  size,
  filled = false,
  onColor,
}: IconRenderProps & { filled?: boolean; onColor?: string }) {
  const t = useTheme();
  const stroke = strokeOf(size);
  const mark = filled ? (onColor ?? t.colors.surface) : color;
  const ring = filled ? 0 : stroke;
  return (
    <View
      style={[
        styles.center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ring,
          borderColor: color,
          backgroundColor: filled ? color : undefined,
        },
      ]}
    >
      <View
        style={{
          width: stroke,
          height: size * 0.28,
          borderRadius: stroke,
          backgroundColor: mark,
        }}
      />
      <View
        style={{
          width: stroke * 1.4,
          height: stroke * 1.4,
          marginTop: size * 0.08,
          borderRadius: stroke,
          backgroundColor: mark,
        }}
      />
    </View>
  );
}

export function PlusGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const bar = {
    position: 'absolute' as const,
    backgroundColor: color,
    borderRadius: stroke,
  };
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View style={[bar, { width: size * 0.6, height: stroke }]} />
      <View style={[bar, { width: stroke, height: size * 0.6 }]} />
    </View>
  );
}

export function LockGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const body = size * 0.72;
  const tall = size * 0.5;
  const loop = size * 0.44;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={[
          {
            width: loop,
            height: size * 0.4,
            marginBottom: -stroke,
            borderWidth: stroke,
            borderColor: color,
            borderTopLeftRadius: loop / 2,
            borderTopRightRadius: loop / 2,
          },
          styles.open,
        ]}
      />
      <View
        style={{
          width: body,
          height: tall,
          borderWidth: stroke,
          borderColor: color,
          borderRadius: stroke * 1.5,
        }}
      />
    </View>
  );
}

export function GripGlyph({ color, size }: IconRenderProps) {
  const dot = size * 0.155;
  const dots = [5, 12, 19].flatMap((y) =>
    [9, 15].map((x) => ({
      key: `${x}-${y}`,
      left: (x / 24) * size - dot / 2,
      top: (y / 24) * size - dot / 2,
    }))
  );
  return (
    <View style={{ width: size, height: size }}>
      {dots.map((d) => (
        <View
          key={d.key}
          style={[
            styles.dot,
            {
              left: d.left,
              top: d.top,
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
}

export const BellGlyph = vectorGlyph(BELL);
export const SearchGlyph = vectorGlyph(SEARCH);
export const ReceiptGlyph = vectorGlyph(RECEIPT);
export const MessageGlyph = vectorGlyph(MESSAGE);
export const MenuGlyph = vectorGlyph(MENU);
export const PersonGlyph = vectorGlyph(PERSON, true);
export const CameraGlyph = vectorGlyph(CAMERA);
export const TruckGlyph = vectorGlyph(TRUCK);
export const ReturnGlyph = vectorGlyph(RETURN);
export const SwapGlyph = vectorGlyph(SWAP);
export const DropletGlyph = vectorGlyph(DROPLET);
export const SunGlyph = vectorGlyph(SUN);
export const StarGlyph = vectorGlyph(STAR);
export const StarFillGlyph = vectorGlyph(STAR, true);
export const HeartGlyph = vectorGlyph(HEART);
export const HeartFillGlyph = vectorGlyph(HEART, true);
export const MoreGlyph = vectorGlyph(MORE);
export const ImageGlyph = vectorGlyph(PICTURE);
export const GridGlyph = vectorGlyph(LAYOUT_GRID);
export const CaretDownGlyph = vectorGlyph(CHEVRON_DOWN);
export const GlobeGlyph = vectorGlyph(GLOBE);
export const PaletteGlyph = vectorGlyph(PALETTE);
export const ChartGlyph = vectorGlyph(CHART);
export const CardGlyph = vectorGlyph(CARD);
export const ClockGlyph = vectorGlyph(CLOCK);
export const SparklesGlyph = vectorGlyph(SPARKLES);
export const MoonGlyph = vectorGlyph(MOON);
export const GearGlyph = vectorGlyph(GEAR);
export const BoxGlyph = vectorGlyph(BOX);
export const StoreGlyph = vectorGlyph(STORE);
export const FileGlyph = vectorGlyph(FILE);
export const WalletGlyph = vectorGlyph(WALLET);
export const LinkGlyph = vectorGlyph(LINK);
export const UsersGlyph = vectorGlyph(USERS);
export const PhoneGlyph = vectorGlyph(PHONE);
export const EyeGlyph = vectorGlyph(EYE);
export const ShareGlyph = vectorGlyph(SHARE);
export const PencilGlyph = vectorGlyph(PENCIL);
export const TypeGlyph = vectorGlyph(TYPE);
export const TextSizeGlyph = vectorGlyph(TEXT_SIZE);
export const AlignGlyph = vectorGlyph(ALIGN);
export const CopyGlyph = vectorGlyph(COPY);
export const SmsGlyph = vectorGlyph(SMS);
export const NoteGlyph = vectorGlyph(NOTE);
export const SendGlyph = vectorGlyph(SEND);
export const ReceivedGlyph = vectorGlyph(RECEIVED);
export const ChecklistGlyph = vectorGlyph(CHECKLIST);
export const AddProductGlyph = vectorGlyph(ADD_PRODUCT);
export const OpenGlyph = vectorGlyph(OPEN);
export const EyeOffGlyph = vectorGlyph(EYE_OFF);
export const TrashGlyph = vectorGlyph(TRASH);
export const FolderGlyph = vectorGlyph(FOLDER);
export const FolderPlusGlyph = vectorGlyph(FOLDER_PLUS);
export const FolderInputGlyph = vectorGlyph(FOLDER_INPUT);
export const RestoreGlyph = vectorGlyph(ARCHIVE_RESTORE);
export const DownloadGlyph = vectorGlyph(DOWNLOAD);
export const DeleteGlyph = vectorGlyph(DELETE);
export const WandGlyph = vectorGlyph(WAND);
export const SlidersGlyph = vectorGlyph(SLIDERS);
export const ImagesGlyph = vectorGlyph(IMAGES);
export const ImagePlusGlyph = vectorGlyph(IMAGE_PLUS);
export const LayoutGlyph = vectorGlyph(LAYOUT);
export const AlignLeftGlyph = vectorGlyph(ALIGN_LEFT);
export const AlignRightGlyph = vectorGlyph(ALIGN_RIGHT);
export const CropGlyph = vectorGlyph(CROP);
export const EraserGlyph = vectorGlyph(ERASER);
export const BrushGlyph = vectorGlyph(BRUSH);
export const BucketGlyph = vectorGlyph(BUCKET);
export const FocusGlyph = vectorGlyph(FOCUS);

export function MonitorGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View
        style={{
          marginTop: size * 0.16,
          width: size * 0.8,
          height: size * 0.54,
          borderWidth: stroke,
          borderRadius: size * 0.08,
          borderColor: color,
        }}
      />
      <View
        style={{ width: stroke, height: size * 0.12, backgroundColor: color }}
      />
      <View
        style={{
          width: size * 0.36,
          height: stroke,
          borderRadius: stroke,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function MobileGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.48,
          height: size * 0.78,
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: size * 0.08,
          borderWidth: stroke,
          borderRadius: size * 0.12,
          borderColor: color,
        }}
      >
        <View
          style={{
            width: size * 0.12,
            height: stroke,
            borderRadius: stroke,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function columnsGlyph(count: number) {
  return function Columns({ color, size }: IconRenderProps) {
    const stroke = strokeOf(size);
    const column = {
      width: size * (count > 2 ? 0.2 : 0.26),
      height: size * 0.66,
      borderWidth: stroke,
      borderRadius: size * 0.06,
      borderColor: color,
    };
    return (
      <View
        style={[
          styles.center,
          { width: size, height: size, flexDirection: 'row', gap: size * 0.06 },
        ]}
      >
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={column} />
        ))}
      </View>
    );
  };
}

export const ColumnsGlyph = columnsGlyph(3);

export const TwoColumnsGlyph = columnsGlyph(2);

export function TagGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const height = size * 0.46;
  const body = size * 0.4;
  const tip = height / Math.SQRT2;
  const hole = stroke * 1.3;
  const round = size * 0.08;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: body + height / 2,
          height,
          transform: [{ rotate: '45deg' }],
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: height / 2,
            top: 0,
            width: body,
            height,
            borderRightWidth: stroke,
            borderTopWidth: stroke,
            borderBottomWidth: stroke,
            borderTopRightRadius: round,
            borderBottomRightRadius: round,
            borderColor: color,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: (height - tip) / 2,
            top: (height - tip) / 2,
            width: tip,
            height: tip,
            borderLeftWidth: stroke,
            borderBottomWidth: stroke,
            borderBottomLeftRadius: round * 0.75,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: height / 2 - hole / 2,
            top: (height - hole) / 2,
            width: hole,
            height: hole,
            borderRadius: hole,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

export function SortGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const head = size * 0.24;
  const shaft = {
    position: 'absolute' as const,
    top: size * 0.16,
    width: stroke,
    height: size * 0.68,
    borderRadius: stroke,
    backgroundColor: color,
  };
  const tip = {
    position: 'absolute' as const,
    width: head,
    height: head,
    borderColor: color,
    transform: [{ rotate: '45deg' }],
  };
  const left = size * 0.3;
  const right = size * 0.7;
  return (
    <View style={{ width: size, height: size }}>
      <View style={[shaft, { left: left - stroke / 2 }]} />
      <View
        style={[
          tip,
          {
            left: left - head / 2,
            top: size * 0.84 - head * 1.2,
            borderRightWidth: stroke,
            borderBottomWidth: stroke,
          },
        ]}
      />
      <View style={[shaft, { left: right - stroke / 2 }]} />
      <View
        style={[
          tip,
          {
            left: right - head / 2,
            top: size * 0.16 + head * 0.2,
            borderLeftWidth: stroke,
            borderTopWidth: stroke,
          },
        ]}
      />
    </View>
  );
}

export function PositionGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const box = size * 0.78;
  const dot = size * 0.26;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: box,
          height: box * 0.92,
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
          padding: size * 0.1,
          borderWidth: stroke,
          borderRadius: size * 0.12,
          borderColor: color,
        }}
      >
        <View
          style={{
            width: dot,
            height: dot,
            borderRadius: size * 0.04,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

export function ResizeGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const arm = size * 0.3;
  const line = {
    position: 'absolute' as const,
    left: size * 0.12,
    top: (size - stroke) / 2,
    width: size * 0.76,
    height: stroke,
    borderRadius: stroke,
    backgroundColor: color,
    transform: [{ rotate: '-45deg' }],
  };
  const corner = {
    position: 'absolute' as const,
    width: arm,
    height: arm,
    borderColor: color,
  };
  return (
    <View style={{ width: size, height: size }}>
      <View style={line} />
      <View
        style={[
          corner,
          {
            right: size * 0.14,
            top: size * 0.14,
            borderTopWidth: stroke,
            borderRightWidth: stroke,
          },
        ]}
      />
      <View
        style={[
          corner,
          {
            left: size * 0.14,
            bottom: size * 0.14,
            borderBottomWidth: stroke,
            borderLeftWidth: stroke,
          },
        ]}
      />
    </View>
  );
}

export function OverlayGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const box = size * 0.78;
  const hatch = {
    position: 'absolute' as const,
    width: box * 1.6,
    height: stroke * 0.85,
    backgroundColor: color,
    transform: [{ rotate: '-45deg' }],
  };
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={[
          styles.center,
          {
            width: box,
            height: box * 0.92,
            overflow: 'hidden',
            borderWidth: stroke,
            borderRadius: size * 0.12,
            borderColor: color,
          },
        ]}
      >
        <View style={[hatch, { top: box * 0.06 }]} />
        <View style={hatch} />
        <View style={[hatch, { bottom: box * 0.06 }]} />
      </View>
    </View>
  );
}

export function MailGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const width = size * 0.8;
  const height = size * 0.6;
  const flap = width * 0.58;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width,
          height,
          alignItems: 'center',
          overflow: 'hidden',
          borderWidth: stroke,
          borderRadius: size * 0.08,
          borderColor: color,
        }}
      >
        <View
          style={{
            width: flap,
            height: flap,
            marginTop: -flap * 0.62,
            borderRightWidth: stroke,
            borderBottomWidth: stroke,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    </View>
  );
}

export function TicketGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  const height = size * 0.6;
  const dash = {
    width: stroke,
    height: height * 0.16,
    borderRadius: stroke,
    backgroundColor: color,
  };
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.82,
          height,
          justifyContent: 'center',
          paddingLeft: size * 0.24,
          borderWidth: stroke,
          borderRadius: size * 0.1,
          borderColor: color,
        }}
      >
        <View style={{ gap: height * 0.1 }}>
          <View style={dash} />
          <View style={dash} />
          <View style={dash} />
        </View>
      </View>
    </View>
  );
}

export function ButtonGlyph({ color, size }: IconRenderProps) {
  const stroke = strokeOf(size);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={[
          styles.center,
          {
            width: size * 0.84,
            height: size * 0.46,
            borderWidth: stroke,
            borderRadius: size,
            borderColor: color,
          },
        ]}
      >
        <View
          style={{
            width: size * 0.4,
            height: stroke,
            borderRadius: stroke,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

const PLAY: IconNode = [
  [
    'path',
    {
      d: 'M6 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L7.5 3.64A1 1 0 0 0 6 4.5z',
    },
  ],
];
const REDO: IconNode = [
  ['path', { d: 'm15 14 5-5-5-5' }],
  ['path', { d: 'M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13' }],
];
const UNDO: IconNode = [
  ['path', { d: 'M9 14 4 9l5-5' }],
  ['path', { d: 'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11' }],
];
export const PlayGlyph = vectorGlyph(PLAY);
export const RedoArrowGlyph = vectorGlyph(REDO);
export const UndoArrowGlyph = vectorGlyph(UNDO);

const ARROW_RIGHT: IconNode = [
  ['path', { d: 'M5 12h14' }],
  ['path', { d: 'm12 5 7 7-7 7' }],
];
const ARROW_DOWN_RIGHT: IconNode = [
  ['path', { d: 'm7 7 10 10' }],
  ['path', { d: 'M17 7v10H7' }],
];
const RADIAL: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '3' }],
  ['path', { d: 'M12 2v3M12 19v3M2 12h3M19 12h3' }],
];
export const ArrowRightGlyph = vectorGlyph(ARROW_RIGHT);
export const ArrowDownRightGlyph = vectorGlyph(ARROW_DOWN_RIGHT);
export const RadialGlyph = vectorGlyph(RADIAL);
