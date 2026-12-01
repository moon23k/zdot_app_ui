import {
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { gradientStyle, makeStyles } from '../../utils/styles';

export type PaymentCardFaceProps = {
  last4: string;
  brand: string;
  usage?: string;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = 196;
const PAD = 22;
const CHIP_W = 38;
const CHIP_H = 28;
const CHIP_FROM = '#e9d9a8';
const CHIP_TO = '#bfa76a';
const NUMBER = 20;
const NUMBER_TRACKING = 2;
const MASK = '•••• •••• ••••';

const useStyles = makeStyles((t) => ({
  root: {
    height: HEIGHT,
    justifyContent: 'space-between',
    padding: PAD,
    borderRadius: t.radius.xl,
    borderWidth: 1,
    borderColor: t.colors.line,
    ...gradientStyle(
      `linear-gradient(135deg, ${t.colors.background}, ${t.colors.disabledSurface})`
    ),
    backgroundColor: t.colors.background,
  },
  chip: {
    width: CHIP_W,
    height: CHIP_H,
    borderRadius: t.radius.sm,
    ...gradientStyle(`linear-gradient(135deg, ${CHIP_FROM}, ${CHIP_TO})`),
    backgroundColor: CHIP_TO,
  },
  number: {
    fontFamily: t.fontFamily,
    fontSize: NUMBER,
    letterSpacing: NUMBER_TRACKING,
    fontWeight: '500',
    color: t.colors.title,
  },
  names: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.space[3],
    marginTop: t.space[2] + t.space[1] / 2,
  },
  name: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
}));

export function PaymentCardFace({
  last4,
  brand,
  usage,
  style,
}: PaymentCardFaceProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      accessible
      accessibilityLabel={`${brand} ${last4}${usage ? `, ${usage}` : ''}`}
      style={[s.root, style]}
    >
      <View style={s.chip} />
      <View>
        <RNText
          numberOfLines={1}
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.number}
        >
          {`${MASK} ${last4}`}
        </RNText>
        <View style={s.names}>
          <RNText
            numberOfLines={1}
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.name}
          >
            {brand}
          </RNText>
          {usage ? (
            <RNText
              numberOfLines={1}
              maxFontSizeMultiplier={t.maxFontScale}
              style={s.name}
            >
              {usage}
            </RNText>
          ) : null}
        </View>
      </View>
    </View>
  );
}
