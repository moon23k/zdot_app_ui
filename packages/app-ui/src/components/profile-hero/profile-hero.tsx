import { View, type StyleProp, type ViewStyle } from 'react-native';
import { CameraGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Face } from '../face/face';
import { Text } from '../text/text';

export type ProfileHeroProps = {
  uri?: string | null;
  name: string;
  email?: string;
  onChangePhoto?: () => void;
  changeLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const FACE = 84;
const BADGE = 32;
const BADGE_RIGHT = -6;
const BADGE_BOTTOM = -4;
const ICON = 18;
const HERO_TOP = 8;
const HERO_BOTTOM = 20;

const useStyles = makeStyles((t) => ({
  root: {
    alignItems: 'center',
    paddingTop: HERO_TOP,
    paddingBottom: HERO_BOTTOM,
  },
  badge: {
    position: 'absolute',
    right: BADGE_RIGHT,
    bottom: BADGE_BOTTOM,
    width: BADGE,
    height: BADGE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
  },
  name: {
    ...t.typography.bodyLg,
    marginTop: t.space[3],
    fontWeight: '500',
    color: t.colors.title,
  },
  email: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
}));

export function ProfileHero({
  uri,
  name,
  email,
  onChangePhoto,
  changeLabel = '사진 변경',
  style,
}: ProfileHeroProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <View>
        <Face uri={uri} size={FACE} />
        {onChangePhoto ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={changeLabel}
            touchHeight={BADGE}
            feedback="small"
            onPress={onChangePhoto}
            style={s.badge}
          >
            <CameraGlyph size={ICON} color={t.colors.mutedForeground} />
          </PressableBase>
        ) : null}
      </View>
      <Text numberOfLines={1} style={s.name}>
        {name}
      </Text>
      {email ? (
        <Text numberOfLines={1} style={s.email}>
          {email}
        </Text>
      ) : null}
    </View>
  );
}
