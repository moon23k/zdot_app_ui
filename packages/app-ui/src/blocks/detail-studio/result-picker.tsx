import { ActivityIndicator, Image, View } from 'react-native';
import { CreditBadge } from '../../components/credit/credit';
import { Skeleton } from '../../components/skeleton/skeleton';
import { useBackdrop } from '../../internal/backdrop';
import { FlowBar } from '../../internal/flow-bar';
import { PressableBase } from '../../internal/pressable-base';
import { RetryGlyph } from '../../internal/retry-glyph';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ResultPickerItem = { key: string; uri: string | null };

export type ResultPickerProps = {
  items: readonly ResultPickerItem[];
  value: string | null;
  onValueChange: (key: string) => void;
  pending?: boolean;
  count?: number;
  ratio?: number;
  placeholder?: string | null;
  indicator?: 'spinner' | 'bar';
  retry?: {
    label: string;
    onPress: () => void;
    cost?: number | null;
    disabled?: boolean;
    loading?: boolean;
  };
};

const RING = 2;
const BLUR = 12;

const useStyles = makeStyles((t) => ({
  flow: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  root: { flex: 1, backgroundColor: t.colors.surface },
  view: { flex: 1, backgroundColor: t.colors.recess },
  clear: { backgroundColor: 'transparent' },
  photo: { width: '100%', height: '100%' },
  busy: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[4],
  },
  slot: { flex: 1 },
  thumb: {
    flex: 1,
    aspectRatio: 1,
    overflow: 'hidden',
    borderRadius: t.radius.md,
    backgroundColor: t.colors.muted,
  },
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: RING,
    borderColor: t.colors.primary,
    borderRadius: t.radius.md,
  },
  retry: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
}));

export function ResultPicker({
  items,
  value,
  onValueChange,
  pending = false,
  count = 4,
  ratio = 1,
  placeholder = null,
  indicator = 'spinner',
  retry,
}: ResultPickerProps) {
  const t = useTheme();
  const s = useStyles();
  const shown = items.find((item) => item.key === value) ?? items[0];
  const slots = pending
    ? Array.from({ length: count }, (_, i) => ({
        key: `__pending${i}`,
        uri: null,
      }))
    : items;
  const single = count === 1;
  const thumb = [s.thumb, { aspectRatio: ratio }];
  const off = !!retry && (retry.disabled || retry.loading || pending);
  const desk = useBackdrop() === 'desk';
  return (
    <View style={[s.root, desk && s.clear]}>
      <View style={[s.view, desk && s.clear]}>
        {pending && placeholder ? (
          <>
            <Image
              source={{ uri: placeholder }}
              resizeMode="contain"
              blurRadius={BLUR}
              style={s.photo}
            />
            {indicator === 'bar' ? (
              <View style={s.flow}>
                <FlowBar label="만드는 중" />
              </View>
            ) : (
              <View style={s.busy}>
                <ActivityIndicator size="large" color={t.colors.primary} />
              </View>
            )}
          </>
        ) : pending || !shown?.uri ? (
          <Skeleton width="100%" height="100%" radius={0} sheen={pending} />
        ) : (
          <Image
            source={{ uri: shown.uri }}
            resizeMode="contain"
            style={s.photo}
          />
        )}
      </View>
      <View accessibilityRole="radiogroup" style={s.row}>
        {single
          ? [0, 1, 2, 3].map((i) => <View key={i} style={s.slot} />)
          : null}
        {(single ? [] : slots).map((item, index) => {
          if (pending) {
            return (
              <View key={item.key} style={thumb}>
                {placeholder ? (
                  <Image
                    source={{ uri: placeholder }}
                    resizeMode="cover"
                    blurRadius={BLUR}
                    style={s.photo}
                  />
                ) : (
                  <Skeleton
                    width="100%"
                    height="100%"
                    radius={t.radius.md}
                    sheen
                  />
                )}
              </View>
            );
          }
          const on = item.key === shown?.key;
          return (
            <PressableBase
              key={item.key}
              onPress={() => onValueChange(item.key)}
              feedback="small"
              accessibilityRole="radio"
              accessibilityLabel={`결과 ${index + 1}`}
              accessibilityState={{ checked: on }}
              style={thumb}
            >
              {item.uri ? (
                <Image
                  source={{ uri: item.uri }}
                  resizeMode="cover"
                  style={s.photo}
                />
              ) : null}
              {on ? <View pointerEvents="none" style={s.ring} /> : null}
            </PressableBase>
          );
        })}
        {retry ? (
          <PressableBase
            onPress={retry.onPress}
            disabled={off}
            feedback="small"
            accessibilityRole="button"
            accessibilityLabel={retry.label}
            accessibilityState={{ disabled: off, busy: !!retry.loading }}
            style={[...thumb, s.retry]}
          >
            {retry.loading ? (
              <ActivityIndicator size="small" color={t.colors.primary} />
            ) : (
              <RetryGlyph
                color={off ? t.icon.disabled : t.icon.default}
                size={t.iconSize.md}
              />
            )}
            {retry.cost != null ? (
              <CreditBadge value={retry.cost} disabled={off} />
            ) : null}
          </PressableBase>
        ) : null}
      </View>
    </View>
  );
}
