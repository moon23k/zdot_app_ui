import { useState, type ReactNode } from 'react';
import { Image, ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { CreditCost } from '../../components/credit/credit';
import { Text } from '../../components/text/text';
import { Checker } from '../../internal/checker';
import { FlowBar } from '../../internal/flow-bar';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { PreviewTile } from '../../components/preview-tile/preview-tile';
import { useSelectMarker } from '../../internal/select-marker';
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
  cutout?: string | null;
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
  ghost: { opacity: 0 },
  rail: {
    gap: t.space[1],
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[1],
  },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  photo: { width: '100%', height: '100%' },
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
  const mark = useSelectMarker();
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
            <View style={[s.circle, on && mark.on]}>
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
                tone={item.disabled ? 'disabled' : on ? 'primary' : 'title'}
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
  cutout,
}: CandidateRailProps) {
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      contentContainerStyle={s.rail}
    >
      {items.map((item) => (
        <PreviewTile
          key={item.key}
          kind={
            item.kind === 'text' ? 'text' : item.checker ? 'checker' : 'image'
          }
          label={item.label}
          uri={item.kind === 'image' ? item.uri : null}
          cutout={item.kind === 'image' && !item.checker ? cutout : null}
          on={item.key === value}
          onPress={() => onValueChange(item.key)}
        />
      ))}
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
