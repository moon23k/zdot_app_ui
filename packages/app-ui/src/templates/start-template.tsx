import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from '../components/button/button';
import { Text } from '../components/text/text';
import { renderIcon, type IconSlot } from '../internal/icon';
import { PressableBase } from '../internal/pressable-base';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

export type StartItem = { key: string; icon: IconSlot; label: string };

export type StartTemplateProps = {
  art?: ReactNode;
  title: string;
  items: readonly StartItem[];
  primaryLabel: string;
  onPrimary: () => void;
  loading?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  topInset?: number;
  bottomInset?: number;
};

const TILE = 44;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  body: {
    flexGrow: 1,
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[12],
    gap: t.space[8],
  },
  head: { alignItems: 'center', gap: t.space[6] },
  title: { textAlign: 'center' },
  items: { gap: t.space[6], paddingHorizontal: t.space[2] },
  item: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: t.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.recess,
  },
  label: { flex: 1 },
  footer: {
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
    gap: t.space[1],
  },
  later: {
    minHeight: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function StartTemplate({
  art,
  title,
  items,
  primaryLabel,
  onPrimary,
  loading = false,
  secondaryLabel,
  onSecondary,
  topInset = 0,
  bottomInset = 0,
}: StartTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, { paddingTop: topInset }]}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.head}>
          {art}
          <Text accessibilityRole="header" variant="display" style={s.title}>
            {title}
          </Text>
        </View>
        <View style={s.items}>
          {items.map((item) => (
            <View key={item.key} style={s.item}>
              <View style={s.tile}>
                {renderIcon(item.icon, {
                  color: t.icon.default,
                  size: t.iconSize.md,
                })}
              </View>
              <Text variant="bodyLg" tone="title" style={s.label}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View
        style={[
          s.footer,
          { paddingBottom: t.layout.footerBottom + bottomInset },
        ]}
      >
        <Button size="lg" loading={loading} onPress={onPrimary}>
          {primaryLabel}
        </Button>
        {secondaryLabel && onSecondary ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={secondaryLabel}
            feedback="small"
            disabled={loading}
            onPress={onSecondary}
            style={s.later}
          >
            <Text tone="muted" weight="medium">
              {secondaryLabel}
            </Text>
          </PressableBase>
        ) : null}
      </View>
    </View>
  );
}
