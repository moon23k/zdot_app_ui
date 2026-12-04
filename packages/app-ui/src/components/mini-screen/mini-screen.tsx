import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type MiniScreenProps = {
  label?: string;
  icon?: IconSlot;
  url?: string | null;
  padded?: boolean;
  children: ReactNode;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const MIN_HEIGHT = 384;
const URL_BAR = 26;

const useStyles = makeStyles((t) => ({
  root: { flexGrow: 1, gap: t.space[2] },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
    paddingHorizontal: t.space[1],
  },
  frame: {
    flexGrow: 1,
    minHeight: MIN_HEIGHT,
    overflow: 'hidden',
    borderRadius: t.radius['2xl'],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  label: { flexShrink: 1 },
  url: {
    height: URL_BAR,
    margin: t.space[2],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.md,
    backgroundColor: t.colors.recess,
  },
  pad: {
    padding: t.space[2] + t.space[1] / 2,
    gap: t.space[2] + t.space[1] / 2,
  },
}));

export function MiniScreen({
  label,
  icon,
  url,
  padded = false,
  children,
  testID,
  style,
}: MiniScreenProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View testID={testID} style={[s.root, style]}>
      {label ? (
        <View style={s.caption}>
          {icon
            ? renderIcon(icon, { color: t.icon.default, size: t.iconSize.md })
            : null}
          <Text variant="label" tone="muted" numberOfLines={1} style={s.label}>
            {label}
          </Text>
        </View>
      ) : null}
      <View style={s.frame}>
        {url ? (
          <View style={s.url}>
            <Text variant="micro" tone="muted" numberOfLines={1}>
              {url}
            </Text>
          </View>
        ) : null}
        {padded ? <View style={s.pad}>{children}</View> : children}
      </View>
    </View>
  );
}
