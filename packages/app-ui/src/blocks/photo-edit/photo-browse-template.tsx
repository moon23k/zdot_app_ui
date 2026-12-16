import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Image, ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { Text } from '../../components/text/text';
import { Checker } from '../../internal/checker';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type FilmStripItem = { key: string; uri: string; aspectRatio?: number };

export type PhotoInfoRow = {
  key: string;
  icon: IconSlot;
  label: string;
  uri?: string | null;
  onPress?: () => void;
};

export type PhotoBarAction = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
};

export type PhotoBrowseTemplateProps = {
  uri: string;
  aspectRatio: number;
  checker?: boolean;
  onPhotoPress?: () => void;
  strip?: readonly FilmStripItem[];
  current?: string;
  onStripPress?: (key: string) => void;
  info?: readonly PhotoInfoRow[] | null;
  actions: readonly PhotoBarAction[];
  bottomInset?: number;
};

const NARROW = 0.75;
const WIDE = 1.5;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  strip: {
    flexGrow: 0,
    paddingVertical: t.space[2],
  },
  track: { alignItems: 'center', gap: t.space[1] / 2 },
  thumb: { height: t.space[8], backgroundColor: t.colors.muted },
  current: {
    height: t.space[10],
    marginHorizontal: t.space[2],
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.title,
    borderRadius: t.radius.sm,
    overflow: 'hidden',
    backgroundColor: t.colors.muted,
  },
  photo: { width: '100%', height: '100%' },
  abs: { position: 'absolute' },
  info: { borderTopWidth: t.lineWidth.hairline, borderTopColor: t.colors.line },
  row: {
    minHeight: t.listRow.oneLine,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    borderBottomWidth: t.lineWidth.hairline,
    borderBottomColor: t.colors.line,
  },
  label: { flex: 1 },
  rowThumb: {
    width: t.controlSize.md,
    height: t.controlSize.md,
    borderRadius: t.radius.md,
    overflow: 'hidden',
    backgroundColor: t.colors.muted,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: t.space[1],
    paddingHorizontal: t.space[2],
  },
  action: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

function fit(box: { width: number; height: number }, ratio: number) {
  if (!box.width || !box.height) return { width: 0, height: 0 };
  const wide = box.width / box.height < ratio;
  return wide
    ? { width: box.width, height: box.width / ratio }
    : { width: box.height * ratio, height: box.height };
}

export function FilmStrip({
  items,
  current,
  onPress,
}: {
  items: readonly FilmStripItem[];
  current?: string;
  onPress?: (key: string) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const small = t.space[8] * NARROW;
  const index = items.findIndex((item) => item.key === current);
  const shape = (ratio?: number) =>
    Math.min(WIDE, Math.max(NARROW, ratio ?? NARROW));
  const wide = t.space[10] * shape(items[index]?.aspectRatio);
  useEffect(() => {
    if (!width || index < 0) return;
    scroll.current?.scrollTo({
      x: index * (small + t.space[1] / 2) + t.space[2] + wide / 2,
      animated: false,
    });
  }, [width, index, small, wide, t.space]);
  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={s.strip}
      contentContainerStyle={[s.track, { paddingHorizontal: width / 2 }]}
    >
      {items.map((item) => {
        const on = item.key === current;
        return (
          <PressableBase
            key={item.key}
            feedback="none"
            onPress={() => onPress?.(item.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={
              on ? [s.current, { width: wide }] : [s.thumb, { width: small }]
            }
          >
            <Image
              source={{ uri: item.uri }}
              resizeMode="cover"
              style={s.photo}
            />
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}

export function PhotoInfoRows({ rows }: { rows: readonly PhotoInfoRow[] }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.info}>
      {rows.map((row) => (
        <PressableBase
          key={row.key}
          onPress={row.onPress}
          disabled={!row.onPress}
          disabledStyle={{}}
          feedback="row"
          accessibilityRole={row.onPress ? 'button' : undefined}
          style={s.row}
        >
          {renderIcon(row.icon, {
            color: t.icon.default,
            size: t.iconSize.md,
          })}
          <Text variant="body" tone="title" numberOfLines={1} style={s.label}>
            {row.label}
          </Text>
          {row.uri ? (
            <View style={s.rowThumb}>
              <Image
                source={{ uri: row.uri }}
                resizeMode="cover"
                style={s.photo}
              />
            </View>
          ) : null}
        </PressableBase>
      ))}
    </View>
  );
}

export function PhotoActionBar({
  actions,
  bottomInset = 0,
}: {
  actions: readonly PhotoBarAction[];
  bottomInset?: number;
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessibilityRole="toolbar"
      style={[s.bar, { paddingBottom: Math.max(bottomInset, t.space[2]) }]}
    >
      {actions.map((action) => (
        <PressableBase
          key={action.key}
          onPress={action.onPress}
          disabled={action.disabled}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={action.label}
          accessibilityState={
            action.active === undefined
              ? { disabled: !!action.disabled }
              : { selected: action.active, disabled: !!action.disabled }
          }
          style={s.action}
        >
          {renderIcon(action.icon, {
            color: action.disabled
              ? t.icon.disabled
              : action.active
                ? t.icon.accent
                : t.icon.strong,
            size: t.iconSize.lg,
          })}
        </PressableBase>
      ))}
    </View>
  );
}

export function PhotoBrowseTemplate({
  uri,
  aspectRatio,
  checker,
  onPhotoPress,
  strip,
  current,
  onStripPress,
  info,
  actions,
  bottomInset,
}: PhotoBrowseTemplateProps) {
  const s = useStyles();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const size = fit(box, aspectRatio);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width, height });
  };
  return (
    <View style={s.root}>
      <View style={s.stage} onLayout={onLayout}>
        <PressableBase
          onPress={onPhotoPress}
          disabled={!onPhotoPress}
          disabledStyle={{}}
          feedback="none"
          accessibilityRole="imagebutton"
          style={size}
        >
          {checker ? <Checker width={size.width} height={size.height} /> : null}
          <Image
            source={{ uri }}
            resizeMode="contain"
            style={[s.photo, checker && s.abs]}
          />
        </PressableBase>
      </View>
      {info ? (
        <PhotoInfoRows rows={info} />
      ) : strip && strip.length > 1 ? (
        <FilmStrip items={strip} current={current} onPress={onStripPress} />
      ) : null}
      <PhotoActionBar actions={actions} bottomInset={bottomInset} />
    </View>
  );
}
