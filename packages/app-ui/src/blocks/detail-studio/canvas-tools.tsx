import { Fragment } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { CheckGlyph, ChevronGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type CanvasToolItem = {
  key: string;
  label: string;
  onPress: () => void;
  icon?: IconSlot;
  swatch?: string;
  disabled?: boolean;
  active?: boolean;
  tone?: 'accent' | 'danger';
  divided?: boolean;
};

export type CanvasToolsProps = {
  items: readonly CanvasToolItem[];
};

export type RewritePagerProps = {
  index: number;
  count: number;
  onIndexChange: (index: number) => void;
  onApply: () => void;
  applyLabel?: string;
  disabled?: boolean;
};

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    padding: t.space[1],
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  tool: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.md,
  },
  on: { backgroundColor: t.colors.muted },
  divider: {
    width: 1,
    height: t.space[5],
    marginHorizontal: t.space[1],
    backgroundColor: t.colors.border,
  },
  swatch: {
    width: t.iconSize.md,
    height: t.iconSize.md,
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  mirror: { transform: [{ scaleX: -1 }] },
  count: {
    minWidth: t.space[10],
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  apply: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    marginLeft: t.space[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.md,
    backgroundColor: t.colors.primary,
  },
  applyOff: { backgroundColor: t.colors.disabledSurface },
}));

export function CanvasTools({ items }: CanvasToolsProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View accessibilityRole="toolbar" style={s.bar}>
      {items.map((item) => {
        const color = item.disabled
          ? t.colors.disabledForeground
          : item.tone === 'accent'
            ? t.colors.primary
            : item.tone === 'danger'
              ? t.colors.danger
              : t.colors.title;
        return (
          <Fragment key={item.key}>
            {item.divided ? <View style={s.divider} /> : null}
            <PressableBase
              onPress={item.onPress}
              disabled={item.disabled}
              disabledStyle={{}}
              feedback="small"
              accessibilityLabel={item.label}
              accessibilityState={
                item.active === undefined
                  ? undefined
                  : { selected: item.active }
              }
              style={[s.tool, item.active && s.on]}
            >
              {item.swatch ? (
                <View style={[s.swatch, { backgroundColor: item.swatch }]} />
              ) : item.icon ? (
                renderIcon(item.icon, { color, size: t.iconSize.md })
              ) : null}
            </PressableBase>
          </Fragment>
        );
      })}
    </View>
  );
}

export function RewritePager({
  index,
  count,
  onIndexChange,
  onApply,
  applyLabel = '적용',
  disabled,
}: RewritePagerProps) {
  const t = useTheme();
  const s = useStyles();
  const first = index <= 0;
  const last = index >= count - 1;
  const ink = (off: boolean) =>
    off ? t.colors.disabledForeground : t.colors.title;
  return (
    <View accessibilityRole="toolbar" style={s.bar}>
      <PressableBase
        onPress={() => onIndexChange(index - 1)}
        disabled={first}
        disabledStyle={{}}
        feedback="small"
        accessibilityLabel="이전"
        style={s.tool}
      >
        <View style={s.mirror}>
          <ChevronGlyph color={ink(first)} size={t.iconSize.md} />
        </View>
      </PressableBase>
      <Text variant="label" weight="medium" style={s.count}>
        {`${index + 1}/${count}`}
      </Text>
      <PressableBase
        onPress={() => onIndexChange(index + 1)}
        disabled={last}
        disabledStyle={{}}
        feedback="small"
        accessibilityLabel="다음"
        style={s.tool}
      >
        <ChevronGlyph color={ink(last)} size={t.iconSize.md} />
      </PressableBase>
      <PressableBase
        onPress={onApply}
        disabled={disabled}
        disabledStyle={{}}
        feedback="small"
        accessibilityLabel={applyLabel}
        style={[s.apply, disabled && s.applyOff]}
      >
        <CheckGlyph
          color={
            disabled ? t.colors.disabledForeground : t.colors.primaryForeground
          }
          size={t.iconSize.md}
        />
      </PressableBase>
    </View>
  );
}
