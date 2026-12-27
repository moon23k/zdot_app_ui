import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import {
  DetailTemplate,
  FormTemplate,
  InsetProvider,
  ListRow,
  ListTemplate,
  MenuTemplate,
  NoticeTemplate,
  Sheet,
  SystemTemplate,
  ValueSheet,
} from '../index';

const noop = () => {};
const DEVICE = { top: 47, bottom: 34 };
const TAB = 112;

const json = async (node: ReactElement) => {
  const view = await render(node);
  const out = JSON.stringify(view.toJSON(), (key, value) =>
    key === '_owner' || typeof value === 'function' ? undefined : value
  );
  await view.unmount();
  return out;
};

type Given = { topInset?: number; bottomInset?: number };

const row = <ListRow title="줄" onPress={noop} />;
const action = { label: '저장', onPress: noop };

const screens: [string, (given: Given) => ReactElement][] = [
  [
    'DetailTemplate',
    ({ bottomInset }) => (
      <DetailTemplate bottomInset={bottomInset}>{row}</DetailTemplate>
    ),
  ],
  [
    'FormTemplate',
    ({ bottomInset }) => (
      <FormTemplate bottomInset={bottomInset} saveAction={action}>
        {row}
      </FormTemplate>
    ),
  ],
  [
    'MenuTemplate',
    ({ bottomInset }) => (
      <MenuTemplate bottomInset={bottomInset}>{row}</MenuTemplate>
    ),
  ],
  [
    'ListTemplate',
    ({ bottomInset }) => (
      <ListTemplate
        bottomInset={bottomInset}
        status="ready"
        data={['a']}
        keyExtractor={(id) => id}
        renderItem={() => row}
        empty={{ title: '없음' }}
        error={{ title: '오류', onRetry: noop }}
      />
    ),
  ],
  [
    'SystemTemplate',
    ({ bottomInset }) => (
      <SystemTemplate
        title="제목"
        primaryAction={action}
        bottomInset={bottomInset}
      />
    ),
  ],
];

const sheets: [string, (given: Given) => ReactElement][] = [
  [
    'Sheet',
    ({ bottomInset }) => (
      <Sheet open onOpenChange={noop} title="시트" bottomInset={bottomInset}>
        {row}
      </Sheet>
    ),
  ],
  [
    'ValueSheet',
    ({ bottomInset }) => (
      <ValueSheet
        open
        onOpenChange={noop}
        title="시트"
        value=""
        onSubmit={noop}
        bottomInset={bottomInset}
      />
    ),
  ],
];

describe.each(screens)('%s', (_, draw) => {
  it('stays at zero without a provider', async () => {
    expect(await json(draw({}))).toBe(await json(draw({ bottomInset: 0 })));
  });

  it('reads the device bottom, then the tab bar space', async () => {
    const device = await json(
      <InsetProvider {...DEVICE}>{draw({})}</InsetProvider>
    );
    expect(device).toBe(await json(draw({ bottomInset: DEVICE.bottom })));
    expect(device).not.toBe(await json(draw({})));
    expect(
      await json(
        <InsetProvider {...DEVICE}>
          <InsetProvider tabBar={TAB}>{draw({})}</InsetProvider>
        </InsetProvider>
      )
    ).toBe(await json(draw({ bottomInset: TAB })));
  });

  it('lets an explicit value win, zero included', async () => {
    for (const bottomInset of [0, 20])
      expect(
        await json(
          <InsetProvider {...DEVICE} tabBar={TAB}>
            {draw({ bottomInset })}
          </InsetProvider>
        )
      ).toBe(await json(draw({ bottomInset })));
  });
});

describe.each(sheets)('%s', (_, draw) => {
  it('reads the device bottom even above a tab bar', async () => {
    expect(await json(draw({}))).toBe(await json(draw({ bottomInset: 0 })));
    expect(
      await json(
        <InsetProvider {...DEVICE} tabBar={TAB}>
          {draw({})}
        </InsetProvider>
      )
    ).toBe(await json(draw({ bottomInset: DEVICE.bottom })));
    expect(
      await json(
        <InsetProvider {...DEVICE} tabBar={TAB}>
          {draw({ bottomInset: 0 })}
        </InsetProvider>
      )
    ).toBe(await json(draw({ bottomInset: 0 })));
  });
});

it('gives the top inset to a template that owns its top edge', async () => {
  const draw = (given: Given) => (
    <NoticeTemplate title="제목" primaryAction={action} {...given}>
      {row}
    </NoticeTemplate>
  );
  expect(
    await json(<InsetProvider {...DEVICE}>{draw({})}</InsetProvider>)
  ).toBe(
    await json(draw({ topInset: DEVICE.top, bottomInset: DEVICE.bottom }))
  );
});

it('adds nothing to a template drawn inside a sheet', async () => {
  const draw = (given: Given) => (
    <InsetProvider {...DEVICE} tabBar={TAB}>
      <Sheet open onOpenChange={noop}>
        <MenuTemplate {...given}>{row}</MenuTemplate>
      </Sheet>
    </InsetProvider>
  );
  expect(await json(draw({}))).toBe(await json(draw({ bottomInset: 0 })));
});
