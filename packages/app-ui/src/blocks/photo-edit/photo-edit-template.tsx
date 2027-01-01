import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Button } from '../../components/button/button';
import { Text } from '../../components/text/text';
import { BackdropView, type Backdrop } from '../../internal/backdrop';
import { ReturnGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { CompareGlyph, RedoGlyph } from './edit-glyphs';

export type EditBarProps = {
  onUndo?: () => void;
  onRedo?: () => void;
  onCompare?: (on: boolean) => void;
  end?: ReactNode;
  topInset?: number;
  labels?: { undo: string; redo: string; compare: string };
};

export type EditTab<T extends string> = {
  value: T;
  label: string;
  icon?: IconSlot;
};

export type EditTabsProps<T extends string> = {
  items: readonly EditTab<T>[];
  value: T;
  onValueChange: (value: T) => void;
};

export type EditFooterAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export type EditFooterProps = {
  cancel: EditFooterAction;
  done: EditFooterAction;
};

export type PhotoEditTemplateProps = {
  bar: ReactNode;
  children: ReactNode;
  tools?: ReactNode;
  float?: ReactNode;
  tabs?: ReactNode;
  footer: ReactNode;
  bottomInset?: number;
  backdrop?: Backdrop;
};

const LABELS = { undo: '되돌리기', redo: '다시 하기', compare: '비교' };

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.space[2],
    backgroundColor: t.colors.surface,
  },
  icon: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mirror: { transform: [{ scaleX: -1 }] },
  end: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: t.space[2],
    paddingRight: t.space[2],
  },
  stage: { flex: 1, backgroundColor: t.colors.recess, overflow: 'hidden' },
  clip: { overflow: 'hidden' },
  room: { flex: 1 },
  float: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: t.space[2],
  },
  tools: {
    paddingTop: t.space[3],
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
    gap: t.space[3],
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: t.space[2],
    paddingVertical: t.space[2],
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.line,
  },
  tab: { flex: 1, alignItems: 'center' },
  pill: {
    minHeight: t.buttonSize.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
  },
  on: { backgroundColor: t.colors.muted },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.space[2],
    paddingTop: t.space[1],
  },
}));

export function EditBar({
  onUndo,
  onRedo,
  onCompare,
  end,
  topInset = 0,
  labels = LABELS,
}: EditBarProps) {
  const t = useTheme();
  const s = useStyles();
  const tint = (on: boolean) => (on ? t.icon.strong : t.icon.disabled);
  return (
    <View
      style={[
        s.bar,
        { height: t.headerHeight + topInset, paddingTop: topInset },
      ]}
    >
      <PressableBase
        onPress={onUndo}
        disabled={!onUndo}
        disabledStyle={{}}
        accessibilityRole="button"
        accessibilityLabel={labels.undo}
        accessibilityState={{ disabled: !onUndo }}
        style={s.icon}
      >
        <ReturnGlyph color={tint(!!onUndo)} size={t.iconSize.lg} />
      </PressableBase>
      <PressableBase
        onPress={onRedo}
        disabled={!onRedo}
        disabledStyle={{}}
        accessibilityRole="button"
        accessibilityLabel={labels.redo}
        accessibilityState={{ disabled: !onRedo }}
        style={s.icon}
      >
        <RedoGlyph color={tint(!!onRedo)} size={t.iconSize.lg} />
      </PressableBase>
      <PressableBase
        onPressIn={() => onCompare?.(true)}
        onPressOut={() => onCompare?.(false)}
        disabled={!onCompare}
        disabledStyle={{}}
        feedback="none"
        accessibilityRole="button"
        accessibilityLabel={labels.compare}
        accessibilityState={{ disabled: !onCompare }}
        style={s.icon}
      >
        <CompareGlyph color={tint(!!onCompare)} size={t.iconSize.lg} />
      </PressableBase>
      <View style={s.end}>{end}</View>
    </View>
  );
}

export function EditTabs<T extends string>({
  items,
  value,
  onValueChange,
}: EditTabsProps<T>) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View accessibilityRole="tablist" style={s.tabs}>
      {items.map((item) => {
        const on = item.value === value;
        return (
          <View key={item.value} style={s.tab}>
            <PressableBase
              onPress={() => onValueChange(item.value)}
              feedback="small"
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: on }}
              style={[s.pill, on && s.on]}
            >
              {item.icon
                ? renderIcon(item.icon, {
                    color: on ? t.icon.strong : t.icon.default,
                    size: t.iconSize.sm,
                  })
                : null}
              <Text variant="label" tone={on ? 'title' : 'muted'}>
                {item.label}
              </Text>
            </PressableBase>
          </View>
        );
      })}
    </View>
  );
}

export function EditFooter({ cancel, done }: EditFooterProps) {
  const s = useStyles();
  return (
    <View style={s.footer}>
      <Button
        variant="secondary"
        size="md"
        onPress={cancel.onPress}
        disabled={cancel.disabled}
      >
        {cancel.label}
      </Button>
      <Button
        size="md"
        onPress={done.onPress}
        disabled={done.disabled}
        loading={done.loading}
      >
        {done.label}
      </Button>
    </View>
  );
}

export function PhotoEditTemplate({
  bar,
  children,
  tools,
  float,
  tabs,
  footer,
  bottomInset = 0,
  backdrop = 'plain',
}: PhotoEditTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const [lift, setLift] = useState(0);
  const measure = (e: LayoutChangeEvent) =>
    setLift(e.nativeEvent.layout.height);
  const body = (
    <>
      <View
        style={[s.room, float ? { paddingBottom: lift + t.space[2] } : null]}
      >
        {children}
      </View>
      {float ? (
        <View pointerEvents="box-none" style={s.float} onLayout={measure}>
          {float}
        </View>
      ) : null}
    </>
  );
  return (
    <KeyboardAvoidingView behavior="padding" style={s.root}>
      {bar}
      {backdrop === 'desk' ? (
        <BackdropView backdrop="desk" style={s.clip}>
          {body}
        </BackdropView>
      ) : (
        <View style={s.stage}>{body}</View>
      )}
      {tools ? <View style={s.tools}>{tools}</View> : null}
      {tabs}
      <View style={{ paddingBottom: Math.max(bottomInset, t.space[2]) }}>
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}
