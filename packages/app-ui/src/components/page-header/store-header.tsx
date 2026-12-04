import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { tileColor } from '../photo/photo';
import { StoreAvatar } from '../store-avatar/store-avatar';
import { Text } from '../text/text';
import { PageHeaderButton, type PageHeaderAction } from './page-header';

export type StoreMarkProps = {
  name: string;
  logo?: string | null;
  cover?: string | null;
  size?: 'sm' | 'lg';
  style?: StyleProp<ViewStyle>;
};

export type StoreHeaderProps = {
  name: string;
  logo?: string | null;
  cover?: string | null;
  onPress?: () => void;
  action?: PageHeaderAction;
  actions?: readonly PageHeaderAction[];
  topInset?: number;
  style?: StyleProp<ViewStyle>;
};

const DOWN = 18;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingBottom: t.space[3],
    paddingHorizontal: t.layout.screenX,
  },
  store: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    minHeight: t.minTouchSize,
  },
  spacer: { flex: 1 },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  name: { flexShrink: 1 },
  lead: { marginRight: t.space[1] },
  down: { transform: [{ rotate: '90deg' }] },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    marginRight: -(t.space[2] + t.space[1] / 2),
  },
}));

export function StoreMark({
  name,
  logo,
  cover,
  size = 'sm',
  style,
}: StoreMarkProps) {
  const t = useTheme();
  const s = useStyles();
  const px = size === 'lg' ? t.controlSize.sm : t.space[8];
  if (logo || cover) {
    return <StoreAvatar size={px} logo={logo} cover={cover} style={style} />;
  }
  return (
    <View
      style={[
        s.mark,
        { width: px, height: px, backgroundColor: tileColor(name) },
        style,
      ]}
    >
      <Text
        weight="medium"
        tone="muted"
        variant={size === 'lg' ? 'bodyLg' : 'label'}
      >
        {name.trim().slice(0, 1)}
      </Text>
    </View>
  );
}

export function StoreHeader({
  name,
  logo,
  cover,
  onPress,
  action,
  actions,
  topInset = 0,
  style,
}: StoreHeaderProps) {
  const t = useTheme();
  const s = useStyles();
  const list = (actions ?? (action ? [action] : [])).slice(0, 2);
  const store = (
    <>
      {logo || cover ? (
        <StoreMark name={name} logo={logo} cover={cover} style={s.lead} />
      ) : null}
      <Text numberOfLines={1} variant="title" style={s.name}>
        {name}
      </Text>
      {onPress ? (
        <View style={s.down}>
          <ChevronGlyph color={t.icon.default} size={DOWN} />
        </View>
      ) : null}
    </>
  );
  return (
    <View style={[s.root, { paddingTop: t.space[1] + topInset }, style]}>
      {onPress ? (
        <PressableBase
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${name} 스토어 선택`}
          style={s.store}
        >
          {store}
        </PressableBase>
      ) : (
        <View style={s.store} accessibilityRole="header">
          {store}
        </View>
      )}
      <View style={s.spacer} />
      {list.length ? (
        <View style={s.actions}>
          {list.map((item, i) => (
            <PageHeaderButton
              key={item.label}
              action={item}
              last={i === list.length - 1}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
