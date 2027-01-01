import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SegmentedControl } from '../components/segmented-control/segmented-control';
import { Text } from '../components/text/text';
import { ChevronGlyph } from '../internal/glyphs';
import { PressableBase } from '../internal/pressable-base';
import {
  BackdropScope,
  useBackdropColor,
  type Backdrop,
} from '../internal/backdrop';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { tokens } from '../theme/tokens';
import { makeStyles } from '../utils/styles';
import { ActionButton, HeaderIconButton, type TemplateAction } from './parts';

export type DesignPickOption<T extends string> = {
  value: T;
  label: string;
};

export type DesignPickTool = {
  key: string;
  label: string;
  icon: ReactNode;
  selected?: boolean;
  onPress: () => void;
};

export type DesignPickTemplateProps<T extends string> = {
  options: readonly DesignPickOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  preview: ReactNode;
  primaryAction: TemplateAction;
  tools?: readonly DesignPickTool[];
  tray?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  topInset?: number;
  bottomInset?: number;
  backdrop?: Backdrop;
};

const BAR_BORDER = 1;

export function designPickBarSpace(bottomInset = 0): number {
  const gap = tokens.space[2];
  return bottomInset + gap * 3 + BAR_BORDER * 2 + tokens.controlSize.lg;
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  top: {
    height: t.headerHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: {
    position: 'absolute',
    left: t.space[1],
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  stage: { flex: 1, overflow: 'hidden' },
  bar: {
    position: 'absolute',
    left: t.space[4],
    right: t.space[4],
    padding: t.space[2],
    borderRadius: t.radius.xl,
    borderWidth: BAR_BORDER,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.md,
  },
  tray: {
    paddingTop: t.space[2],
    paddingHorizontal: t.space[2],
    paddingBottom: t.space[4],
    marginBottom: t.space[2],
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
  },
  tool: {
    width: t.space[16],
    height: t.controlSize.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderRadius: t.radius.lg,
  },
  toolOn: { backgroundColor: t.colors.muted },
  go: { flex: 1 },
}));

function Tool({ tool }: { tool: DesignPickTool }) {
  const s = useStyles();
  const selected = !!tool.selected;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={tool.label}
      accessibilityState={{ selected }}
      feedback="small"
      onPress={tool.onPress}
      style={[s.tool, selected && s.toolOn]}
    >
      {tool.icon}
      <Text
        variant="caption"
        tone={selected ? 'default' : 'muted'}
        numberOfLines={1}
      >
        {tool.label}
      </Text>
    </PressableBase>
  );
}

export function DesignPickTemplate<T extends string>({
  options,
  value,
  onValueChange,
  preview,
  primaryAction,
  tools,
  tray,
  onBack,
  backLabel = '뒤로',
  topInset: givenTop,
  bottomInset: givenBottom,
  backdrop = 'plain',
}: DesignPickTemplateProps<T>) {
  const { top: topInset, bottom: bottomInset } = useScreenInsets({
    top: givenTop,
    bottom: givenBottom,
  });
  const t = useTheme();
  const s = useStyles();
  const bg = useBackdropColor(backdrop);
  return (
    <View style={[s.root, { paddingTop: topInset, backgroundColor: bg }]}>
      <BackdropScope backdrop={backdrop}>
        <View style={s.top}>
          {onBack ? (
            <View style={s.back}>
              <HeaderIconButton
                icon={ChevronGlyph}
                label={backLabel}
                onPress={onBack}
                mirror
              />
            </View>
          ) : null}
          <SegmentedControl
            variant="pill"
            size="lg"
            items={options}
            value={value}
            onValueChange={onValueChange}
          />
        </View>
        <View style={s.stage}>{preview}</View>
        <View style={[s.bar, { bottom: bottomInset + t.space[2] }]}>
          {tray ? <View style={s.tray}>{tray}</View> : null}
          <View style={s.row}>
            {tools?.map((tool) => (
              <Tool key={tool.key} tool={tool} />
            ))}
            <ActionButton action={primaryAction} style={s.go} />
          </View>
        </View>
      </BackdropScope>
    </View>
  );
}
