import { useState, type ReactNode } from 'react';
import { Image, ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { CreditCost } from '../../components/credit/credit';
import { Text } from '../../components/text/text';
import { Checker } from '../../internal/checker';
import { FlowBar } from '../../internal/flow-bar';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PhotoLevels = {
  brightness: number;
  contrast: number;
  saturation: number;
};

export type RoundToolItem = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: () => void;
  cost?: number | null;
  active?: boolean;
  disabled?: boolean;
};

export type RoundToolsProps = {
  items: readonly RoundToolItem[];
  labels?: 'all' | 'active' | 'none';
  align?: 'start' | 'center';
};

export type CandidateItem =
  | {
      kind: 'image';
      key: string;
      label: string;
      uri: string | null;
      checker?: boolean;
    }
  | { kind: 'text'; key: string; label: string };

export type CandidateRailProps = {
  items: readonly CandidateItem[];
  value: string | null;
  onValueChange: (key: string) => void;
};

export type EditPhotoProps = {
  uri: string;
  aspectRatio: number;
  checker?: boolean;
  levels?: PhotoLevels | null;
  pending?: boolean;
  pendingLabel?: string;
  children?: ReactNode;
};

const useStyles = makeStyles((t) => ({
  tools: {
    flexDirection: 'row',
    gap: t.space[6],
  },
  center: { justifyContent: 'center' },
  tool: { alignItems: 'center', gap: t.space[1] },
  circle: {
    width: t.buttonSize.lg,
    height: t.buttonSize.lg,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: t.lineWidth.focus,
    borderColor: 'transparent',
    backgroundColor: t.colors.muted,
  },
  circleOn: {
    borderColor: t.colors.primaryEdge,
    backgroundColor: t.colors.primaryTint,
  },
  ghost: { opacity: 0 },
  rail: { gap: t.space[2], paddingHorizontal: t.layout.screenX },
  railBleed: { marginHorizontal: -t.layout.screenX, flexGrow: 0 },
  tile: {
    width: t.space[16],
    height: t.space[16],
    borderRadius: t.radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
  },
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primaryEdge,
    borderRadius: t.radius.lg,
  },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  photo: { width: '100%', height: '100%' },
  tileLabel: { textAlign: 'center', paddingHorizontal: t.space[1] },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  flow: { position: 'absolute', left: 0, right: 0, bottom: 0 },
}));

export function levelFilter(levels: PhotoLevels | null | undefined) {
  if (!levels) return undefined;
  const { brightness, contrast, saturation } = levels;
  if (!brightness && !contrast && !saturation) return undefined;
  return [
    { brightness: 1 + brightness },
    { contrast: 1 + contrast },
    { saturate: 1 + saturation },
  ];
}

export function RoundTools({
  items,
  labels = 'all',
  align = 'start',
}: RoundToolsProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessibilityRole="toolbar"
      style={[s.tools, align === 'center' && s.center]}
    >
      {items.map((item) => {
        const on = !!item.active && !item.disabled;
        const shown =
          labels === 'all' || (labels === 'active' && on) ? true : false;
        return (
          <PressableBase
            key={item.key}
            onPress={item.onPress}
            disabled={item.disabled}
            feedback="small"
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={
              item.active === undefined
                ? { disabled: !!item.disabled }
                : { selected: item.active, disabled: !!item.disabled }
            }
            style={s.tool}
          >
            <View style={[s.circle, on && s.circleOn]}>
              {renderIcon(item.icon, {
                color: item.disabled
                  ? t.icon.disabled
                  : on
                    ? t.icon.accent
                    : t.icon.strong,
                size: t.iconSize.md,
              })}
            </View>
            {labels === 'none' ? null : (
              <Text
                variant="caption"
                tone={item.disabled ? 'disabled' : 'title'}
                numberOfLines={1}
                importantForAccessibility="no"
                style={shown ? undefined : s.ghost}
              >
                {item.label}
              </Text>
            )}
            {item.cost != null ? (
              <CreditCost
                value={item.cost}
                tone={item.disabled ? 'disabled' : 'muted'}
              />
            ) : null}
          </PressableBase>
        );
      })}
    </View>
  );
}

export function CandidateRail({
  items,
  value,
  onValueChange,
}: CandidateRailProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      style={s.railBleed}
      contentContainerStyle={s.rail}
    >
      {items.map((item) => {
        const on = item.key === value;
        return (
          <PressableBase
            key={item.key}
            onPress={() => onValueChange(item.key)}
            feedback="small"
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: on }}
            style={s.tile}
          >
            {item.kind === 'text' ? (
              <Text
                variant="caption"
                tone="title"
                numberOfLines={2}
                style={s.tileLabel}
              >
                {item.label}
              </Text>
            ) : (
              <>
                {item.checker ? (
                  <View style={s.fill}>
                    <Checker width={t.space[16]} height={t.space[16]} />
                  </View>
                ) : null}
                {item.uri ? (
                  <Image
                    source={{ uri: item.uri }}
                    resizeMode={item.checker ? 'contain' : 'cover'}
                    style={s.photo}
                  />
                ) : null}
              </>
            )}
            {on ? <View pointerEvents="none" style={s.ring} /> : null}
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}

export function fitSize(
  box: { width: number; height: number },
  ratio: number
): { width: number; height: number } {
  if (!box.width || !box.height || !ratio) return { width: 0, height: 0 };
  return box.width / box.height < ratio
    ? { width: box.width, height: box.width / ratio }
    : { width: box.height * ratio, height: box.height };
}

export function EditPhoto({
  uri,
  aspectRatio,
  checker,
  levels,
  pending = false,
  pendingLabel = '만드는 중',
  children,
}: EditPhotoProps) {
  const s = useStyles();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const size = fitSize(box, aspectRatio);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width, height });
  };
  return (
    <View style={s.stage} onLayout={onLayout}>
      <View style={size}>
        {checker ? <Checker width={size.width} height={size.height} /> : null}
        <View
          collapsable={false}
          style={[s.fill, { filter: levelFilter(levels) }]}
        >
          <Image source={{ uri }} resizeMode="contain" style={s.photo} />
        </View>
        {children}
      </View>
      {pending ? (
        <View style={s.flow} accessibilityLabel={pendingLabel}>
          <FlowBar label={pendingLabel} />
        </View>
      ) : null}
    </View>
  );
}
