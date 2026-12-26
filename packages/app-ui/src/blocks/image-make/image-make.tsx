import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import { FlatList, Image, View, type LayoutChangeEvent } from 'react-native';
import { CreditCost } from '../../components/credit/credit';
import { ProgressRing } from '../../components/progress-circle/progress-ring';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { useBackdrop } from '../../internal/backdrop';
import { FlowBar } from '../../internal/flow-bar';
import {
  CheckGlyph,
  ChevronGlyph,
  ImagePlusGlyph,
} from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { PreviewTile } from '../../components/preview-tile/preview-tile';
import { RatioGlyphRow } from '../ratio-glyph-row/ratio-glyph-row';
import { RetryGlyph } from '../../internal/retry-glyph';
import { useTheme } from '../../theme/theme-provider';
import { StageFocusContext } from '../detail-studio/photo-stage-template';
import { makeStyles } from '../../utils/styles';

export type MakeFrameProps = {
  ratio: number;
  ratioLabel: string;
  onRatioPress?: () => void;
  ratioTitle?: string;
  uri?: string | null;
  pending?: boolean;
  outline?: boolean;
  onAdd?: () => void;
  addLabel?: string;
  onPhotoPress?: () => void;
  photoLabel?: string;
  pendingLabel?: string;
  showRatio?: boolean;
  fill?: 'contain' | 'cover';
  align?: 'center' | 'top';
  textBox?: readonly number[] | null;
  textSelected?: boolean;
  onTextPress?: () => void;
  textLabel?: string;
  cells?: readonly MakeCell[] | null;
  source?: string | null;
  notice?: string | null;
  span?: boolean;
};

export type MakeCell = {
  key: string;
  uri?: string | null;
  progress?: number | null;
  onPress?: () => void;
  label?: string;
};

export type RatioPopoverItem = { key: string; label: string; ratio: number };

export type RatioPopoverProps = {
  open: boolean;
  items: readonly RatioPopoverItem[];
  value: string;
  onValueChange: (key: string) => void;
  onClose: () => void;
  closeLabel?: string;
};

export type ResultThumbsItem = { key: string; uri: string | null };

export type ResultThumbsProps = {
  items: readonly ResultThumbsItem[];
  value: string | null;
  onValueChange: (key: string) => void;
  pending?: boolean;
  count?: number;
  retry?: {
    label: string;
    onPress: () => void;
    cost?: number | null;
    disabled?: boolean;
  };
};

const CLEAR = { backgroundColor: 'transparent' } as const;

const BLUR = { from: 14, to: 4 } as const;

const useStyles = makeStyles((t) => ({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
  },
  box: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
  },
  dashed: {
    borderWidth: t.lineWidth.hairline,
    borderStyle: 'dashed',
    borderColor: t.colors.faint,
  },
  fill: { width: '100%', height: '100%' },
  top: { justifyContent: 'flex-start' },
  flow: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  chip: {
    position: 'absolute',
    top: t.space[3],
    right: t.space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.space[8],
    paddingLeft: t.space[3],
    paddingRight: t.space[2],
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  down: { transform: [{ rotate: '90deg' }] },
  text: { position: 'absolute' },
  textOn: {
    position: 'absolute',
    top: -t.space[2],
    right: -t.space[2],
    bottom: -t.space[2],
    left: -t.space[2],
    borderRadius: t.radius.sm,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.primary,
  },
  add: {
    width: t.space[12],
    height: t.space[12],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  blur: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  pop: {
    position: 'absolute',
    left: t.space[4],
    right: t.space[4],
    bottom: t.radius['2xl'] + t.space[2],
    padding: t.space[2],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  thumbs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.space[3],
    paddingTop: t.space[1],
    paddingBottom: t.space[2] + t.typography.caption.lineHeight,
  },
  grid: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.lineWidth.selected,
  },
  cell: { overflow: 'hidden', backgroundColor: t.colors.recess },
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    position: 'absolute',
    top: t.space[3],
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.space[8],
    paddingLeft: t.space[3],
    paddingRight: t.space[4],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.veil,
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    minHeight: t.minTouchSize,
    marginLeft: t.space[1],
  },
}));

function fit(room: { width: number; height: number }, ratio: number) {
  if (!room.width || !room.height) {
    return null;
  }
  const width = Math.min(room.width, room.height * ratio);
  return { width, height: width / ratio };
}

export function MakeFrame({
  ratio,
  ratioLabel,
  onRatioPress,
  ratioTitle = '비율',
  uri,
  pending = false,
  outline = true,
  onAdd,
  addLabel = '사진 추가',
  onPhotoPress,
  photoLabel = '사진 바꾸기',
  pendingLabel = '만드는 중',
  showRatio = true,
  fill = 'contain',
  align = 'center',
  textBox,
  textSelected = false,
  onTextPress,
  textLabel = '문구 수정',
  cells,
  source,
  notice,
  span = false,
}: MakeFrameProps) {
  const t = useTheme();
  const s = useStyles();
  const focus = useContext(StageFocusContext);
  const desk = useBackdrop() === 'desk' || !!focus?.clear;
  const mark = useRef<ComponentRef<typeof View>>(null);
  const report = () => {
    const stage = focus?.stage.current;
    if (!stage || !mark.current) return;
    mark.current.measureLayout(stage, (_x, y, _w, h) => focus.report(y + h));
  };
  useEffect(() => {
    if (!textSelected) focus?.report(null);
  }, [textSelected, focus]);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const measure = (e: LayoutChangeEvent) =>
    setRoom({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    });
  const full =
    (span || (!!cells && cells.length > 0)) &&
    room.width > 0 &&
    room.height > 0;
  const box = full ? room : fit(room, ratio);
  let inner = null;
  if (cells && cells.length > 0 && box) {
    const half = cells.length > 1;
    const gap = t.lineWidth.selected;
    const w = half ? (box.width - gap) / 2 : box.width;
    const h = half ? (box.height - gap) / 2 : box.height;
    inner = (
      <View style={s.grid}>
        {cells.map((cell) => (
          <MakeCellView
            key={cell.key}
            cell={cell}
            source={source ?? uri ?? null}
            width={w}
            height={h}
          />
        ))}
      </View>
    );
  } else if (pending) {
    inner = (
      <>
        {uri ? (
          <Image
            source={{ uri }}
            resizeMode="cover"
            blurRadius={t.space[3]}
            style={s.blur}
          />
        ) : (
          <Skeleton width="100%" height="100%" radius={0} sheen />
        )}
        <View style={s.flow}>
          <FlowBar label={pendingLabel} />
        </View>
      </>
    );
  } else if (uri) {
    const photo = <Image source={{ uri }} resizeMode={fill} style={s.fill} />;
    inner = onPhotoPress ? (
      <PressableBase
        onPress={onPhotoPress}
        accessibilityRole="button"
        accessibilityLabel={photoLabel}
        style={s.fill}
      >
        {photo}
      </PressableBase>
    ) : (
      photo
    );
  } else if (onAdd) {
    inner = (
      <PressableBase
        onPress={onAdd}
        feedback="small"
        accessibilityRole="button"
        accessibilityLabel={addLabel}
        style={s.add}
      >
        <ImagePlusGlyph color={t.icon.default} size={t.iconSize.lg} />
      </PressableBase>
    );
  }
  return (
    <View
      testID="make-frame"
      style={[s.stage, desk && CLEAR, align === 'top' && s.top]}
      onLayout={measure}
    >
      {box ? (
        <View style={[s.box, box, outline && !pending && !cells && s.dashed]}>
          {inner}
          {notice ? (
            <View
              style={s.notice}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              <CheckGlyph color={t.colors.background} size={t.iconSize.sm} />
              <Text variant="eyebrow" weight="regular" tone="inverse">
                {notice}
              </Text>
            </View>
          ) : null}
          {textBox && onTextPress && uri && !pending ? (
            <PressableBase
              onPress={onTextPress}
              feedback="none"
              accessibilityRole="button"
              accessibilityLabel={textLabel}
              style={[
                s.text,
                {
                  left: `${textBox[0]! * 100}%`,
                  top: `${textBox[1]! * 100}%`,
                  width: `${textBox[2]! * 100}%`,
                  height: `${textBox[3]! * 100}%`,
                },
              ]}
            >
              {textSelected ? (
                <View ref={mark} style={s.textOn} onLayout={report} />
              ) : null}
            </PressableBase>
          ) : null}
          {showRatio ? (
            <PressableBase
              onPress={onRatioPress}
              disabled={!onRatioPress}
              disabledStyle={{}}
              feedback="small"
              accessibilityRole="button"
              accessibilityLabel={`${ratioTitle}, ${ratioLabel}`}
              style={s.chip}
            >
              <Text variant="label" tone="title" weight="medium">
                {ratioLabel}
              </Text>
              <View style={s.down}>
                <ChevronGlyph color={t.icon.default} size={t.iconSize.sm} />
              </View>
            </PressableBase>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function MakeCellView({
  cell,
  source,
  width,
  height,
}: {
  cell: MakeCell;
  source: string | null;
  width: number;
  height: number;
}) {
  const s = useStyles();
  const done = !!cell.uri;
  const [shown, setShown] = useState(false);
  const p = done ? 1 : (cell.progress ?? 0);
  const face = (
    <>
      {done && shown ? null : source ? (
        <Image
          source={{ uri: source }}
          resizeMode="cover"
          blurRadius={Math.round(BLUR.from - (BLUR.from - BLUR.to) * p)}
          style={s.fill}
        />
      ) : (
        <Skeleton width="100%" height="100%" radius={0} sheen />
      )}
      {done && shown ? null : (
        <View style={s.ring}>
          <ProgressRing value={p} size="lg" accessibilityLabel={cell.label} />
        </View>
      )}
      {done ? (
        <Image
          source={{ uri: cell.uri! }}
          resizeMode="cover"
          onLoad={() => setShown(true)}
          testID={`make-shot-${cell.key}`}
          style={s.ring}
        />
      ) : null}
    </>
  );
  return (
    <View style={[s.cell, { width, height }]}>
      {done && cell.onPress ? (
        <PressableBase
          onPress={cell.onPress}
          accessibilityRole="button"
          accessibilityLabel={cell.label}
          style={s.fill}
        >
          {face}
        </PressableBase>
      ) : (
        face
      )}
    </View>
  );
}

export type MakeViewerAction = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: () => void;
};

export type MakeViewerProps = {
  items: readonly { key: string; uri: string }[];
  index: number;
  onIndexChange: (index: number) => void;
  ratio: number;
  actions: readonly MakeViewerAction[];
  bottomInset?: number;
};

const useViewerStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  page: { flex: 1, justifyContent: 'center' },
  rail: { flexGrow: 0 },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[2],
    paddingVertical: t.space[3],
  },
  dot: {
    width: t.space[2] - t.lineWidth.selected,
    height: t.space[2] - t.lineWidth.selected,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.line,
  },
  dotOn: { backgroundColor: t.colors.title },
  tiles: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingHorizontal: t.space[3],
  },
  tile: {
    flex: 1,
    height: t.space[16],
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.tile,
  },
}));

export function MakeViewer({
  items,
  index,
  onIndexChange,
  ratio,
  actions,
  bottomInset = 0,
}: MakeViewerProps) {
  const t = useTheme();
  const s = useViewerStyles();
  const [width, setWidth] = useState(0);
  return (
    <View style={[s.root, { paddingBottom: bottomInset + t.space[3] }]}>
      <View
        style={s.page}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <FlatList
            data={items}
            initialScrollIndex={index}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.key}
            getItemLayout={(_d, i) => ({
              length: width,
              offset: width * i,
              index: i,
            })}
            onMomentumScrollEnd={(e) =>
              onIndexChange(Math.round(e.nativeEvent.contentOffset.x / width))
            }
            renderItem={({ item }) => (
              <Image
                source={{ uri: item.uri }}
                resizeMode="cover"
                style={{ width, height: width / ratio }}
              />
            )}
            style={s.rail}
          />
        ) : null}
      </View>
      {items.length > 1 ? (
        <View style={s.dots}>
          {items.map((item, n) => (
            <View key={item.key} style={[s.dot, n === index && s.dotOn]} />
          ))}
        </View>
      ) : null}
      <View style={s.tiles}>
        {actions.map((action) => (
          <PressableBase
            key={action.key}
            onPress={action.onPress}
            feedback="small"
            accessibilityRole="button"
            accessibilityLabel={action.label}
            style={s.tile}
          >
            {renderIcon(action.icon, {
              color: t.icon.default,
              size: t.iconSize.lg,
            })}
            <Text variant="caption" tone="title">
              {action.label}
            </Text>
          </PressableBase>
        ))}
      </View>
    </View>
  );
}

export function RatioPopover({
  open,
  items,
  value,
  onValueChange,
  onClose,
  closeLabel = '닫기',
}: RatioPopoverProps) {
  const s = useStyles();
  if (!open) {
    return null;
  }
  return (
    <>
      <PressableBase
        onPress={onClose}
        feedback="none"
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
        style={s.scrim}
      />
      <View style={s.pop}>
        <RatioGlyphRow
          fit
          items={items.map((item) => ({
            key: item.key,
            label: item.label,
            ratio: item.ratio,
          }))}
          value={value}
          onValueChange={onValueChange}
        />
      </View>
    </>
  );
}

export function ResultThumbs({
  items,
  value,
  onValueChange,
  pending = false,
  count = 4,
  retry,
}: ResultThumbsProps) {
  const t = useTheme();
  const s = useStyles();
  const shown = items.find((item) => item.key === value) ?? items[0];
  const off = !!retry && (retry.disabled || pending);
  return (
    <View accessibilityRole="radiogroup" style={s.thumbs}>
      {pending
        ? Array.from({ length: count }, (_, i) => (
            <PreviewTile key={i} kind="wait" />
          ))
        : items.map((item, index) => (
            <PreviewTile
              key={item.key}
              kind="image"
              uri={item.uri}
              label={`결과 ${index + 1}`}
              showLabel={false}
              on={item.key === shown?.key}
              onPress={() => onValueChange(item.key)}
            />
          ))}
      {retry && !pending ? (
        <PressableBase
          onPress={retry.onPress}
          disabled={off}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={retry.label}
          accessibilityState={{ disabled: off }}
          style={s.retry}
        >
          <RetryGlyph
            color={off ? t.icon.disabled : t.icon.default}
            size={t.iconSize.md}
          />
          {retry.cost != null ? (
            <CreditCost value={retry.cost} tone={off ? 'disabled' : 'muted'} />
          ) : null}
        </PressableBase>
      ) : null}
    </View>
  );
}
