import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { TrashGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type SwipeActionTone = 'primary' | 'danger';

export type SwipeActionProps = {
  label: string;
  tone?: SwipeActionTone;
  onPress?: () => void;
};

export const SWIPE_ACTION_WIDTH = 88;

const useStyles = makeStyles((t) => ({
  swipe: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: t.layout.screenX,
    backgroundColor: t.colors.primary,
  },
  danger: {
    width: SWIPE_ACTION_WIDTH,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: t.layout.screenX,
    backgroundColor: t.colors.surface,
  },
  circle: {
    width: t.controlSize.md,
    height: t.controlSize.md,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.dangerFill,
  },
  circleLg: { width: t.controlSize.lg, height: t.controlSize.lg },
}));

export function SwipeAction({
  label,
  tone = 'primary',
  onPress,
}: SwipeActionProps) {
  const t = useTheme();
  const s = useStyles();
  const [tall, setTall] = useState(false);
  if (tone === 'danger') {
    return (
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={label}
        feedback="small"
        onPress={onPress}
        style={s.danger}
        onLayout={(e) =>
          setTall(e.nativeEvent.layout.height >= t.listRow.twoLine)
        }
      >
        <View style={[s.circle, tall && s.circleLg]}>
          <TrashGlyph
            color={t.colors.dangerForeground}
            size={tall ? t.iconSize.lg : t.iconSize.md}
          />
        </View>
      </PressableBase>
    );
  }
  return (
    <View style={s.swipe}>
      <Text tone="onPrimary" weight="medium">
        {label}
      </Text>
    </View>
  );
}
