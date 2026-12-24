import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { StoreAvatar } from '../../components/store-avatar/store-avatar';
import { Text } from '../../components/text/text';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type InviteCardProps = {
  title: string;
  logo?: string | null;
  cover?: string | null;
  line?: string;
  compact?: boolean;
  description?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  card: { alignItems: 'center' },
  cover: { alignSelf: 'stretch' },
  logo: {
    marginTop: -t.space[10],
    borderWidth: t.space[1],
    borderColor: t.colors.surface,
  },
  name: { marginTop: t.space[4] },
  line: { marginTop: t.space[1] },
  mark: {
    width: t.space[12] + t.space[2],
    height: t.space[12] + t.space[2],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.recess,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    padding: t.space[3],
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.line,
    backgroundColor: t.colors.surface,
  },
  small: {
    width: t.space[10],
    height: t.space[10],
    borderRadius: t.radius.md,
    backgroundColor: t.colors.recess,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: t.space[1] / 2 },
}));

const initial = (title: string) => Array.from(title.trim())[0] ?? '';

export function InviteCard({
  title,
  logo,
  cover,
  line,
  compact,
  description,
  onPress,
  style,
}: InviteCardProps) {
  const t = useTheme();
  const s = useStyles();
  if (compact) {
    const content = (
      <>
        {logo || cover ? (
          <StoreAvatar
            shape="tile"
            size={t.space[10]}
            logo={logo}
            cover={cover}
          />
        ) : (
          <View style={s.small}>
            <Text variant="bodyLg" weight="medium">
              {initial(title)}
            </Text>
          </View>
        )}
        <View style={s.body}>
          <Text variant="body" weight="medium">
            {title}
          </Text>
          {description ? (
            <Text variant="caption" tone="muted">
              {description}
            </Text>
          ) : null}
        </View>
        {onPress ? (
          <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
        ) : null}
      </>
    );
    return onPress ? (
      <PressableBase
        feedback="row"
        onPress={onPress}
        accessibilityRole="button"
        style={[s.compact, style]}
      >
        {content}
      </PressableBase>
    ) : (
      <View style={[s.compact, style]}>{content}</View>
    );
  }
  return (
    <View style={[s.card, style]}>
      {cover ? (
        <Photo
          source={{ uri: cover }}
          aspectRatio={4 / 3}
          radius={t.radius.lg}
          seed={title}
          style={s.cover}
        />
      ) : null}
      {logo ? (
        <StoreAvatar size="lg" logo={logo} style={cover ? s.logo : undefined} />
      ) : cover ? null : (
        <View style={s.mark}>
          <Text variant="title">{initial(title)}</Text>
        </View>
      )}
      <Text variant="title" accessibilityRole="header" style={s.name}>
        {title}
      </Text>
      {line ? (
        <Text variant="body" tone="muted" style={s.line}>
          {line}
        </Text>
      ) : null}
    </View>
  );
}
