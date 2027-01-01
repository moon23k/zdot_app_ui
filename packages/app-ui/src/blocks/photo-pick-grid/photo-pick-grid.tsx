import { useState } from 'react';
import {
  View,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  EmptyState,
  type EmptyStateProps,
} from '../../components/empty-state/empty-state';
import { Photo } from '../../components/photo/photo';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { CheckDisc } from '../../internal/check-disc';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { TextActionButton } from '../../internal/text-action';
import { makeStyles } from '../../utils/styles';

export type PhotoPickItem = {
  key: string;
  image: string | ImageSourcePropType;
  label?: string;
};

export type PhotoPickGridProps = {
  items: readonly PhotoPickItem[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  max?: number;
  onDone: () => void;
  doneLabel?: string;
  loading?: boolean;
  loadingCount?: number;
  empty?: Pick<EmptyStateProps, 'title'>;
  style?: StyleProp<ViewStyle>;
};

const COLUMNS = 3;
const GAP = 3;
const MARK = 24;
const LOADING = 9;

const useStyles = makeStyles((t) => ({
  head: {
    minHeight: t.controlSize.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[2],
  },
  count: { fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  cell: { overflow: 'hidden' },
  mark: { position: 'absolute', top: t.space[2], right: t.space[2] },
  ring: {
    width: MARK,
    height: MARK,
    borderRadius: MARK / 2,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
}));

function source(image: string | ImageSourcePropType): ImageSourcePropType {
  return typeof image === 'string' ? { uri: image } : image;
}

export function PhotoPickGrid({
  items,
  value,
  onValueChange,
  max,
  onDone,
  doneLabel = '완료',
  loading = false,
  loadingCount = LOADING,
  empty,
  style,
}: PhotoPickGridProps) {
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const side = width > 0 ? (width - GAP * (COLUMNS - 1)) / COLUMNS : 0;
  const full = max !== undefined && value.length >= max;
  const cell = { width: side, height: side };

  const toggle = (key: string) => {
    if (value.includes(key)) {
      haptic('select');
      onValueChange(value.filter((k) => k !== key));
      return;
    }
    if (full) {
      haptic('error');
      return;
    }
    haptic('select');
    onValueChange([...value, key]);
  };

  const grid = (
    <View
      testID="photo-pick-grid"
      style={s.grid}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {side > 0 && loading
        ? Array.from({ length: Math.max(0, loadingCount) }, (_, i) => (
            <Skeleton key={i} width={side} height={side} radius={0} />
          ))
        : null}
      {side > 0 && !loading
        ? items.map((item, i) => {
            const on = value.includes(item.key);
            const blocked = full && !on;
            return (
              <PressableBase
                key={item.key}
                onPress={() => toggle(item.key)}
                feedback="none"
                accessibilityRole="checkbox"
                accessibilityLabel={item.label ?? `사진 ${i + 1}`}
                accessibilityState={{ checked: on }}
                disabled={blocked}
                disabledStyle={{}}
                onDisabledPress={() => haptic('error')}
                style={[s.cell, cell]}
              >
                <Photo
                  source={source(item.image)}
                  seed={item.key}
                  radius={0}
                  style={cell}
                />
                <View pointerEvents="none" style={s.mark}>
                  {on ? <CheckDisc size={MARK} /> : <View style={s.ring} />}
                </View>
              </PressableBase>
            );
          })
        : null}
    </View>
  );

  return (
    <View style={style}>
      <View style={s.head}>
        <Text
          variant="bodyLg"
          tone="primary"
          weight="medium"
          accessibilityLabel={`선택 ${value.length}`}
          style={s.count}
        >
          {String(value.length)}
        </Text>
        <TextActionButton
          action={{ label: doneLabel, onPress: onDone, disabled: loading }}
        />
      </View>
      {empty && !loading ? (
        <EmptyState variant="section" title={empty.title} />
      ) : (
        grid
      )}
    </View>
  );
}
