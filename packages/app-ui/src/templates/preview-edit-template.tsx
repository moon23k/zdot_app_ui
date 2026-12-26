import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { HeaderAction, NavHeader } from '../components/page-header/nav-header';
import { Text } from '../components/text/text';
import { ToastHost } from '../components/toast/toast';
import { MobileGlyph, MonitorGlyph } from '../internal/glyphs';
import { haptic } from '../internal/haptics';
import { renderIcon, type IconSlot } from '../internal/icon';
import { IconTip, useIconTip } from '../internal/icon-tip';
import { PressableBase } from '../internal/pressable-base';
import { useSlide } from '../internal/use-slide';
import {
  BackdropScope,
  useBackdropColor,
  type Backdrop,
} from '../internal/backdrop';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import type { TemplateAction } from './parts';

export type PreviewDevice = 'web' | 'mobile';

export type PreviewEditChoice = {
  key: string;
  label: string;
  art?: IconSlot;
  artOnly?: boolean;
  selected: boolean;
  disabled?: boolean;
  reason?: string;
  onPress: () => void;
};

export type PreviewEditTool = {
  key: string;
  label: string;
  icon: IconSlot;
  disabled?: boolean;
};

export type PreviewEditTemplateProps = {
  title: string;
  saveAction: TemplateAction;
  onBack?: () => void;
  backLabel?: string;
  device: PreviewDevice;
  onDeviceChange: (device: PreviewDevice) => void;
  deviceNotes?: Partial<Record<PreviewDevice, string>>;
  compareLabel?: string;
  onCompareChange?: (comparing: boolean) => void;
  actions?: ReactNode;
  children: ReactNode;
  choices?: readonly PreviewEditChoice[];
  tray?: ReactNode;
  tools: readonly PreviewEditTool[];
  tool: string;
  onToolChange: (key: string) => void;
  topInset?: number;
  bottomInset?: number;
  backdrop?: Backdrop;
};

const DEVICES: readonly {
  value: PreviewDevice;
  label: string;
  icon: IconSlot;
}[] = [
  { value: 'web', label: '웹', icon: MonitorGlyph },
  { value: 'mobile', label: '모바일', icon: MobileGlyph },
];

const EDGE = 1.5;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: t.layout.screenTop,
    paddingHorizontal: t.layout.groupGap,
    paddingBottom: t.space[2],
  },
  segment: {
    height: t.space[10],
    flexDirection: 'row',
    padding: t.space[1],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    minWidth: t.space[12],
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
  },
  thumb: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  compare: {
    height: t.space[8],
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
    borderWidth: EDGE,
    borderColor: t.colors.surface,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  compareOn: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surface,
  },
  card: {
    flex: 1,
    minHeight: 0,
    backgroundColor: t.colors.surface,
  },
  stage: { flex: 1, overflow: 'hidden' },
  bar: {
    paddingTop: t.space[3],
    paddingHorizontal: t.layout.groupGap,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  choices: {
    height: t.space[16] + t.space[5],
    flexDirection: 'row',
    gap: t.space[2],
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[2],
    borderRadius: t.radius.lg,
    borderWidth: EDGE,
    borderColor: t.colors.background,
    backgroundColor: t.colors.background,
  },
  tileOn: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surface,
  },
  tabs: {
    flexDirection: 'row',
    marginTop: t.space[2],
    borderTopWidth: 1,
    borderTopColor: t.colors.line,
  },
  tabOff: { opacity: 1 },
  tab: {
    flex: 1,
    minHeight: t.space[16],
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
  },
}));

function DeviceOption({
  label,
  icon,
  note,
  selected,
  tip,
  onPress,
  onHold,
  onLayout,
}: {
  label: string;
  icon: IconSlot;
  note?: string;
  selected: boolean;
  tip: boolean;
  onPress: () => void;
  onHold: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={note ? `${label} ${note}` : label}
      feedback="none"
      touchHeight={t.space[8]}
      onPress={onPress}
      onLongPress={onHold}
      onLayout={onLayout}
      style={s.option}
    >
      {renderIcon(icon, {
        color: selected ? t.colors.title : t.colors.mutedForeground,
        size: t.iconSize.sm,
      })}
      {note ? (
        <Text
          variant="eyebrow"
          tone={selected ? 'primary' : 'secondary'}
          numberOfLines={1}
        >
          {note}
        </Text>
      ) : null}
      {tip ? <IconTip label={label} /> : null}
    </PressableBase>
  );
}

function ChoiceTile({ choice }: { choice: PreviewEditChoice }) {
  const t = useTheme();
  const s = useStyles();
  const { selected } = choice;
  const reason = choice.disabled ? choice.reason : undefined;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={reason ? `${choice.label} ${reason}` : choice.label}
      accessibilityState={{ selected, disabled: choice.disabled }}
      feedback="small"
      disabled={choice.disabled}
      disabledStyle={reason ? s.tabOff : undefined}
      onPress={() => {
        haptic('select');
        choice.onPress();
      }}
      style={[s.tile, selected && s.tileOn]}
    >
      {choice.art
        ? renderIcon(choice.art, {
            color: selected ? t.colors.primaryEdge : t.colors.input,
            size: t.iconSize.lg,
          })
        : null}
      {choice.art && choice.artOnly ? null : (
        <Text
          variant="eyebrow"
          weight="regular"
          tone={selected ? 'primary' : reason ? 'muted' : 'title'}
          numberOfLines={1}
        >
          {reason ? `${choice.label} · ${reason}` : choice.label}
        </Text>
      )}
    </PressableBase>
  );
}

function ToolTab({
  tool,
  selected,
  onPress,
}: {
  tool: PreviewEditTool;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const off = !!tool.disabled;
  const color = off
    ? t.icon.disabled
    : selected
      ? t.icon.accent
      : t.icon.default;
  const tone = off ? 'disabled' : selected ? 'primary' : 'muted';
  return (
    <PressableBase
      accessibilityRole="tab"
      accessibilityLabel={tool.label}
      accessibilityState={{ selected, disabled: off }}
      feedback="small"
      disabled={off}
      disabledStyle={s.tabOff}
      onPress={onPress}
      style={s.tab}
    >
      {renderIcon(tool.icon, { color, size: t.iconSize.md })}
      <Text variant="caption" tone={tone} numberOfLines={1}>
        {tool.label}
      </Text>
    </PressableBase>
  );
}

export function PreviewEditTemplate({
  title,
  saveAction,
  onBack,
  backLabel = '뒤로',
  device,
  onDeviceChange,
  deviceNotes,
  compareLabel = '원본과 비교',
  onCompareChange,
  actions,
  children,
  choices,
  tray,
  tools,
  tool,
  onToolChange,
  topInset = 0,
  bottomInset = 0,
  backdrop = 'plain',
}: PreviewEditTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const bg = useBackdropColor(backdrop);
  const slide = useSlide(device);
  const deviceTip = useIconTip();
  const [comparing, setComparing] = useState(false);
  const [barHeight, setBarHeight] = useState(0);
  const bare = tray === null && !tools.length && !choices?.length;
  const barBottom = bottomInset + (tools.length ? 0 : t.space[3]);
  const hold = (next: boolean) => {
    setComparing(next);
    onCompareChange?.(next);
  };
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[s.root, { backgroundColor: bg }]}
    >
      <BackdropScope backdrop={backdrop}>
        <NavHeader
          title={title}
          leading={onBack ? 'back' : 'none'}
          leadingLabel={backLabel}
          onLeadingPress={onBack}
          topInset={topInset}
          surface="card"
          right={
            <HeaderAction
              label={saveAction.label}
              disabled={saveAction.disabled || saveAction.loading}
              onPress={saveAction.onPress}
            />
          }
        />
        <View style={s.row}>
          <View accessibilityRole="tablist" style={s.segment}>
            <Animated.View pointerEvents="none" style={[s.thumb, slide.box]} />
            {DEVICES.map((option) => {
              const selected = option.value === device;
              return (
                <DeviceOption
                  key={option.value}
                  label={option.label}
                  icon={option.icon}
                  note={deviceNotes?.[option.value]}
                  selected={selected}
                  tip={deviceTip.tip === option.value}
                  onHold={() => deviceTip.show(option.value)}
                  onPress={() => {
                    if (selected) return;
                    haptic('select');
                    onDeviceChange(option.value);
                  }}
                  onLayout={slide.measure(option.value)}
                />
              );
            })}
          </View>
          {onCompareChange ? (
            <PressableBase
              onPress={() => {}}
              onPressIn={() => hold(true)}
              onPressOut={() => hold(false)}
              accessibilityRole="button"
              accessibilityLabel={compareLabel}
              accessibilityState={{ selected: comparing }}
              feedback="small"
              style={[s.compare, comparing && s.compareOn]}
            >
              <Text
                variant="caption"
                weight="medium"
                tone={comparing ? 'title' : 'default'}
              >
                {compareLabel}
              </Text>
            </PressableBase>
          ) : null}
          {actions}
        </View>
        <View style={s.card}>
          <View style={s.stage}>{children}</View>
        </View>
        {bare ? null : (
          <View
            testID="preview-edit-bar"
            onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)}
            style={[s.bar, { paddingBottom: barBottom }]}
          >
            {tray ??
              (choices?.length ? (
                <View style={s.choices}>
                  {choices.map((choice) => (
                    <ChoiceTile key={choice.key} choice={choice} />
                  ))}
                </View>
              ) : null)}
            {tools.length ? (
              <View accessibilityRole="tablist" style={s.tabs}>
                {tools.map((item) => (
                  <ToolTab
                    key={item.key}
                    tool={item}
                    selected={item.key === tool}
                    onPress={() => {
                      if (item.key !== tool) onToolChange(item.key);
                    }}
                  />
                ))}
              </View>
            ) : null}
          </View>
        )}
        <ToastHost bottom={(bare ? bottomInset : barHeight) + t.space[3]} />
      </BackdropScope>
    </KeyboardAvoidingView>
  );
}
