import { Image, View } from 'react-native';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';
import { FloatingCard } from './floating-card';
import { scaled, useUnit } from './stage';

export type SaveStageProps = {
  uri?: string;
  tint?: string | null;
  legal: string;
  label: string;
};

const STAGE = { width: 390, height: 580 };
const CARD = { x: 61, y: 175, width: 268, height: 268, rotate: -1 };
const LEGAL = 549;

const useStyles = makeStyles((t) => ({
  stage: { alignSelf: 'center' },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[8] },
  image: { width: '100%', height: '100%' },
  legal: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
}));

export function SaveStage({ uri, tint, legal, label }: SaveStageProps) {
  const s = useStyles();
  const u = useUnit();
  return (
    <View
      style={[s.stage, { width: STAGE.width * u, height: STAGE.height * u }]}
    >
      <FloatingCard
        frame={scaled(u, CARD)}
        tint={tint}
        radius="2xl"
        accessibilityLabel={label}
      >
        <View style={s.pad}>
          {uri ? (
            <Image source={{ uri }} resizeMode="contain" style={s.image} />
          ) : null}
        </View>
      </FloatingCard>
      <View style={[s.legal, { top: LEGAL * u }]}>
        <Text variant="label" tone="muted">
          {legal}
        </Text>
      </View>
    </View>
  );
}
