import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ListRow } from '../../components/list-row/list-row';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';

export type SetupStep = {
  key: string;
  label: string;
  done: boolean;
  onPress?: () => void;
};

export type SetupGuideProps = {
  title: string;
  steps: readonly SetupStep[];
  style?: StyleProp<ViewStyle>;
};

export type SetupGuideLoadingProps = {
  loading: true;
  title: string;
  steps: readonly string[];
  style?: StyleProp<ViewStyle>;
};

const MARK = 24;
const RING = 1.5;

const useStyles = makeStyles((t) => ({
  head: {
    paddingTop: t.space[2],
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  mark: {
    width: MARK,
    height: MARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: MARK,
    height: MARK,
    borderRadius: t.radius.full,
    borderWidth: RING,
    borderColor: t.colors.input,
  },
}));

function SetupGuideLoading({ title, steps, style }: SetupGuideLoadingProps) {
  const s = useStyles();
  return (
    <View style={style}>
      <View style={s.head}>
        <Text variant="label" weight="medium" tone="muted">
          {title}
        </Text>
      </View>
      {steps.map((label) => (
        <ListRow
          key={label}
          loading
          title={label}
          leading={<View style={s.mark} />}
          value={false}
          end="none"
        />
      ))}
    </View>
  );
}

export function SetupGuide(props: SetupGuideProps | SetupGuideLoadingProps) {
  if ('loading' in props) {
    return <SetupGuideLoading {...props} />;
  }
  return <SetupGuideContent {...props} />;
}

function SetupGuideContent({ title, steps, style }: SetupGuideProps) {
  const s = useStyles();
  return (
    <View style={style}>
      <View style={s.head}>
        <Text variant="label" weight="medium" tone="muted">
          {title}
        </Text>
      </View>
      {steps
        .filter((step) => !step.done)
        .map((step) => (
          <ListRow
            key={step.key}
            title={step.label}
            titleLines={2}
            leading={<View style={s.ring} />}
            end="nav"
            onPress={step.onPress}
          />
        ))}
    </View>
  );
}
