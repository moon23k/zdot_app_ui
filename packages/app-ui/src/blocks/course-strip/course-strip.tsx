import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { StoreAvatar } from '../../components/store-avatar/store-avatar';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type CourseStopStatus = 'accepted' | 'invited' | 'declined';

export type CourseStop = {
  key: string;
  name: string;
  day: string;
  logo?: string | null;
  cover?: string | null;
  status: CourseStopStatus;
};

export type CourseStripProps = {
  stops: readonly CourseStop[];
  onPressStop?: (key: string) => void;
  style?: StyleProp<ViewStyle>;
};

const STEP = 72;
const CIRCLE = 48;

const useStyles = makeStyles((t) => ({
  content: { paddingHorizontal: t.layout.screenX - (STEP - CIRCLE) / 2 },
  row: { flexDirection: 'row' },
  line: {
    position: 'absolute',
    top: CIRCLE / 2 - t.lineWidth.hairline / 2,
    left: STEP / 2,
    right: STEP / 2,
    height: t.lineWidth.hairline,
    backgroundColor: t.colors.line,
  },
  stop: { width: STEP, alignItems: 'center', gap: t.space[1] },
  backing: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
  },
  dim: { opacity: t.opacity.disabled },
  mark: { alignSelf: 'center' },
  labels: { alignItems: 'center' },
}));

export function CourseStrip({ stops, onPressStop, style }: CourseStripProps) {
  const s = useStyles();
  const shown = stops.filter((stop) => stop.status !== 'declined');
  if (!shown.length) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.content}
      style={style}
    >
      <View style={s.row}>
        {shown.length > 1 ? <View style={s.line} /> : null}
        {shown.map((stop) => {
          const invited = stop.status === 'invited';
          return (
            <PressableBase
              key={stop.key}
              accessibilityRole={onPressStop ? 'button' : undefined}
              accessibilityLabel={[stop.name, stop.day, invited && '초대 중']
                .filter(Boolean)
                .join(', ')}
              onPress={onPressStop ? () => onPressStop(stop.key) : undefined}
              feedback="small"
              style={s.stop}
            >
              <View style={s.backing}>
                <StoreAvatar
                  size="md"
                  logo={stop.logo}
                  cover={stop.cover}
                  style={[s.mark, invited && s.dim]}
                />
              </View>
              <View style={s.labels}>
                <Text
                  variant="caption"
                  tone={invited ? 'muted' : 'title'}
                  numberOfLines={1}
                >
                  {stop.day}
                </Text>
                {invited ? (
                  <Text variant="caption" tone="muted" numberOfLines={1}>
                    초대 중
                  </Text>
                ) : null}
              </View>
            </PressableBase>
          );
        })}
      </View>
    </ScrollView>
  );
}
