import { useState } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { CheckDisc } from '../../internal/check-disc';
import { SparklesGlyph, WandGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type ArchiveGridMark = 'generate' | 'edit';

export type ArchiveGridItem = {
  key: string;
  uri: string | null;
  mark?: ArchiveGridMark;
  logo?: boolean;
  locked?: boolean;
  label?: string;
};

export type ArchiveGridProps = {
  title: string;
  count: string;
  items: readonly ArchiveGridItem[];
  onPress: (key: string) => void;
  onLongPress?: (key: string) => void;
  selecting?: boolean;
  selected?: readonly string[];
  style?: StyleProp<ViewStyle>;
};

export type ArchiveGridLoadingProps = {
  loading: true;
  count?: number;
  style?: StyleProp<ViewStyle>;
};

const COLUMNS = 3;
const GAP = 3;
const RING = 24;
const SHADE = 0.45;
const LOADING = 9;
const LOGO_INSET = 0.2;

const useStyles = makeStyles((t) => ({
  head: {
    minHeight: t.controlSize.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[4],
    paddingBottom: t.space[2],
  },
  count: { fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  cell: { overflow: 'hidden', backgroundColor: t.colors.muted },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.background,
  },
  mark: {
    position: 'absolute',
    right: t.space[2],
    bottom: t.space[2],
    width: t.space[6],
    height: t.space[6],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: withAlpha(t.colors.title, SHADE),
  },
  pick: { position: 'absolute', top: t.space[2], right: t.space[2] },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  locked: { opacity: t.opacity.disabled },
}));

function isLoading(
  props: ArchiveGridProps | ArchiveGridLoadingProps
): props is ArchiveGridLoadingProps {
  return 'loading' in props && props.loading === true;
}

export function ArchiveGrid(props: ArchiveGridProps | ArchiveGridLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const side = width > 0 ? (width - GAP * (COLUMNS - 1)) / COLUMNS : 0;
  const cell = { width: side, height: side };
  const measure = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);

  if (isLoading(props)) {
    return (
      <View style={props.style}>
        <View style={s.head}>
          <Skeleton width={t.space[16]} height={t.space[4]} />
        </View>
        <View style={s.grid} onLayout={measure}>
          {side > 0
            ? Array.from({ length: props.count ?? LOADING }, (_, i) => (
                <Skeleton key={i} width={side} height={side} radius={0} />
              ))
            : null}
        </View>
      </View>
    );
  }

  const {
    title,
    count,
    items,
    onPress,
    onLongPress,
    selecting = false,
    selected = [],
    style,
  } = props;
  const logoSide = side * (1 - LOGO_INSET * 2);

  return (
    <View style={style}>
      <View style={s.head}>
        <Text variant="body" tone="title">
          {title}
        </Text>
        <Text variant="label" tone="muted" style={s.count}>
          {count}
        </Text>
      </View>
      <View testID="archive-grid" style={s.grid} onLayout={measure}>
        {side > 0
          ? items.map((item) => {
              const on = selected.includes(item.key);
              const blocked = selecting && !!item.locked;
              return (
                <PressableBase
                  key={item.key}
                  onPress={() => {
                    if (selecting) haptic('select');
                    onPress(item.key);
                  }}
                  onLongPress={
                    onLongPress && !item.locked
                      ? () => onLongPress(item.key)
                      : undefined
                  }
                  feedback="small"
                  disabled={blocked}
                  disabledStyle={s.locked}
                  onDisabledPress={() => haptic('error')}
                  accessibilityRole={selecting ? 'checkbox' : 'button'}
                  accessibilityState={
                    selecting ? { checked: on, disabled: blocked } : undefined
                  }
                  accessibilityLabel={
                    item.label ??
                    (item.logo ? '로고' : item.mark ? 'AI 이미지' : '사진')
                  }
                  style={[s.cell, cell, item.logo && s.logo]}
                >
                  {item.uri ? (
                    <Photo
                      source={{ uri: item.uri }}
                      seed={item.key}
                      radius={0}
                      resizeMode={item.logo ? 'contain' : 'cover'}
                      style={
                        item.logo ? { width: logoSide, height: logoSide } : cell
                      }
                    />
                  ) : null}
                  {item.mark ? (
                    <View pointerEvents="none" style={s.mark}>
                      {item.mark === 'edit' ? (
                        <WandGlyph
                          color={t.icon.onAccent}
                          size={t.iconSize.sm}
                        />
                      ) : (
                        <SparklesGlyph
                          color={t.icon.onAccent}
                          size={t.iconSize.sm}
                        />
                      )}
                    </View>
                  ) : null}
                  {selecting && !item.locked ? (
                    <View pointerEvents="none" style={s.pick}>
                      {on ? <CheckDisc size={RING} /> : <View style={s.ring} />}
                    </View>
                  ) : null}
                </PressableBase>
              );
            })
          : null}
      </View>
    </View>
  );
}
