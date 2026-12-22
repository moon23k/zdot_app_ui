import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from 'react-native';
import { Phone } from '../__stories__/phone';
import { ProgressCircle } from '../components/progress-circle/progress-circle';
import { BackdropView } from '../internal/backdrop';
import { useTheme } from '../theme/theme-provider';
import { SystemTemplate } from './system-template';

function DownloadIcon({ size }: { size: number }) {
  const t = useTheme();
  return (
    <Text
      style={{ fontFamily: t.fontFamily, fontSize: size, lineHeight: size }}
    >
      ⬇
    </Text>
  );
}

function Update() {
  return (
    <Phone>
      <SystemTemplate
        icon={DownloadIcon}
        title={'새 버전으로\n업데이트해 주세요'}
        primaryAction={{ label: '업데이트', onPress: () => {} }}
      />
    </Phone>
  );
}

function Making() {
  return (
    <Phone>
      <BackdropView backdrop="desk">
        <SystemTemplate
          backdrop="desk"
          asset={<ProgressCircle size={40} accessibilityLabel="만드는 중" />}
        />
      </BackdropView>
    </Phone>
  );
}

function Demo() {
  return (
    <>
      <Update />
      <Making />
    </>
  );
}

const meta = { title: 'Templates/9 시스템', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
