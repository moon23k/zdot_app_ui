import { Image, View } from 'react-native';
import { Text } from '../../components/text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import { scaled, useUnit } from './stage';

export type SaveStageProps = {
  uri?: string;
  tint?: string | null;
  legal: string;
  label: string;
  saved?: number | null;
  savedLabel?: string;
};

const STAGE = { width: 390, height: 580 };
const CARD = { x: 61, y: 175, width: 268, height: 268, rotate: -1 };
const LEGAL = 549;
const BADGE = 56;

const useStyles = makeStyles((t) => ({
  stage: { alignSelf: 'center' },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[8] },
  image: { width: '100%', height: '100%' },
  legal: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  badge: {
    position: 'absolute',
    width: BADGE,
    height: BADGE,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.surface,
    boxShadow: t.shadow.float,
  },
}));

export function SaveStage({
  uri,
  tint,
  legal,
  label,
  saved,
  savedLabel,
}: SaveStageProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  const done = saved != null && saved > 0;
  const frame = scaled(u, CARD);
  return (
    <View
      style={[s.stage, { width: STAGE.width * u, height: STAGE.height * u }]}
    >
      <FloatingCard
        frame={frame}
        tint={tint}
        radius="2xl"
        selected={done}
        mark={false}
        accessibilityLabel={label}
      >
        <View style={s.pad}>
          {uri ? (
            <Image source={{ uri }} resizeMode="contain" style={s.image} />
          ) : null}
        </View>
      </FloatingCard>
      {done ? (
        <View
          accessible
          accessibilityLabel={savedLabel}
          style={[
            s.badge,
            {
              left: frame.x + frame.width - BADGE / 2,
              top: frame.y - BADGE / 2,
            },
          ]}
        >
          <DeskGlyph
            icon="check"
            color={t.icon.onAccent}
            size={t.iconSize.sm}
          />
          <Text variant="caption" tone="onPrimary">
            {saved}
          </Text>
        </View>
      ) : null}
      <View style={[s.legal, { top: LEGAL * u }]}>
        <Text variant="label" tone="muted">
          {legal}
        </Text>
      </View>
    </View>
  );
}
