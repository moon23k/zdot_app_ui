import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { sample } from '../../__stories__/helpers';
import { Text } from '../../components/text/text';
import { LogoRow } from '../logo-row/logo-row';
import { MapSheet, type MapSheetSnap } from './map-sheet';

const stores = [
  { key: 'a', name: '서교 반점', logo: sample(42, 112).uri, badge: 2 },
  { key: 'b', name: '와우 커피', logo: sample(43, 112).uri },
  { key: 'c', name: '서교 베이커리', logo: sample(44, 112).uri },
] as const;

const frame = {
  height: 640,
  overflow: 'hidden',
  backgroundColor: '#f4f3ef',
} as const;
const pad = { paddingHorizontal: 20, paddingVertical: 12 } as const;

function Demo() {
  const [snap, setSnap] = useState<MapSheetSnap>('peek');
  return (
    <View style={frame}>
      <MapSheet
        snap={snap}
        onSnapChange={setSnap}
        topInset={56}
        bottomInset={16}
        header={
          <>
            <View style={pad}>
              <Text variant="title">링크된 가게 3</Text>
            </View>
            <LogoRow
              items={stores.map((store) => ({
                ...store,
                state: 'linked' as const,
                onPress: () => {},
              }))}
            />
          </>
        }
      >
        {Array.from({ length: 16 }, (_, i) => (
          <View key={i} style={pad}>
            <Text>가까운 가게 {i + 1}</Text>
          </View>
        ))}
      </MapSheet>
    </View>
  );
}

const meta = { title: 'Blocks/MapSheet', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Peek: StoryObj<typeof meta> = {};
