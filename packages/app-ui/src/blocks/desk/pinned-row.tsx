import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type PinnedRowProps = {
  title: string;
  caption?: string;
  image?: string | null;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 36;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[2] + t.space[1] / 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: t.colors.line,
    backgroundColor: t.colors.surface,
  },
  thumb: { width: THUMB },
  body: { flex: 1, minWidth: 0 },
  title: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
    color: t.colors.title,
  },
  caption: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    letterSpacing: 0,
    color: t.colors.mutedForeground,
  },
}));

export function PinnedRow({
  title,
  caption,
  image,
  onPress,
  style,
}: PinnedRowProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[title, caption].filter(Boolean).join(', ')}
      feedback="row"
      onPress={onPress}
      disabled={!onPress}
      disabledStyle={{}}
      style={[s.root, style]}
    >
      {image !== undefined ? (
        <Photo
          source={{ uri: image ?? '' }}
          seed={title}
          radius={t.radius.md}
          style={s.thumb}
        />
      ) : null}
      <View style={s.body}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={t.maxFontScale}
          style={s.title}
        >
          {title}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.caption}
          >
            {caption}
          </Text>
        ) : null}
      </View>
      {onPress ? (
        <ChevronGlyph color={t.colors.arcMuted} size={t.iconSize.sm} />
      ) : null}
    </PressableBase>
  );
}
