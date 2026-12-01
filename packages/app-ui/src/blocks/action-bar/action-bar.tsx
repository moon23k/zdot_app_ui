import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../../components/button/button';
import { IconButton } from '../../components/icon-button/icon-button';
import type { IconSlot } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { gradientStyle, makeStyles } from '../../utils/styles';

export type ActionBarTool = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export type ActionBarAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  done?: boolean;
  cost?: number | null;
  was?: number | null;
  icon?: IconSlot;
  onBlocked?: () => void;
};

export type ActionBarProps = {
  tools?: readonly ActionBarTool[];
  action: ActionBarAction;
  tone?: 'background' | 'surface';
  fade?: boolean;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -t.space[6],
    height: t.space[6],
  },
  main: { flex: 1 },
}));

export function ActionBar({
  tools,
  action,
  tone = 'background',
  fade = true,
  bottomInset = 0,
  style,
}: ActionBarProps) {
  const t = useTheme();
  const s = useStyles();
  const fill = tone === 'surface' ? t.colors.surface : t.colors.background;
  return (
    <View
      accessibilityRole="toolbar"
      style={[
        s.bar,
        {
          paddingBottom: t.layout.footerBottom + bottomInset,
          backgroundColor: fill,
        },
        style,
      ]}
    >
      {fade ? (
        <View
          pointerEvents="none"
          style={[
            s.fade,
            gradientStyle(
              `linear-gradient(to top, ${fill}, ${withAlpha(fill, 0)})`
            ),
          ]}
        />
      ) : null}
      {tools?.map((tool) => (
        <IconButton
          key={tool.key}
          icon={tool.icon}
          accessibilityLabel={tool.label}
          onPress={tool.onPress}
          disabled={tool.disabled}
          size="lg"
        />
      ))}
      <Button
        size="lg"
        onPress={action.onPress}
        disabled={action.disabled}
        loading={action.loading}
        done={action.done}
        cost={action.cost}
        was={action.was}
        leftIcon={action.icon}
        onBlocked={action.onBlocked}
        style={s.main}
      >
        {action.label}
      </Button>
    </View>
  );
}
