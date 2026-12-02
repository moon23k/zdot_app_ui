import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../button/button';
import { Field } from '../field/field';
import { Text } from '../text/text';
import { makeStyles } from '../../utils/styles';
import { Sheet } from './sheet';

export type ValueSheetKind = 'text' | 'number' | 'amount';

export type ValueSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  value: string;
  onSubmit: (value: string) => void;
  kind?: ValueSheetKind;
  unit?: string;
  placeholder?: string;
  maxLength?: number;
  submitLabel?: string;
  allowEmpty?: boolean;
  loading?: boolean;
  error?: string;
  bottomInset?: number;
};

const GROUP = /\B(?=(\d{3})+(?!\d))/g;

const useStyles = makeStyles((t) => ({
  body: { gap: t.space[4], paddingTop: t.space[2] },
}));

function clean(kind: ValueSheetKind, text: string): string {
  return kind === 'text' ? text : text.replace(/\D/g, '');
}

function shown(kind: ValueSheetKind, raw: string): string {
  return kind === 'amount' ? raw.replace(GROUP, ',') : raw;
}

export function ValueSheet({
  open,
  onOpenChange,
  title,
  value,
  onSubmit,
  kind = 'text',
  unit,
  placeholder,
  maxLength,
  submitLabel = '저장',
  allowEmpty = false,
  loading,
  error,
  bottomInset = 0,
}: ValueSheetProps) {
  const s = useStyles();
  const [draft, setDraft] = useState(() => clean(kind, value));
  const [seen, setSeen] = useState(open);
  if (open !== seen) {
    setSeen(open);
    if (open) setDraft(clean(kind, value));
  }
  const raw = kind === 'text' ? draft.trim() : draft;
  const blocked = !allowEmpty && raw === '';
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      bottomInset={bottomInset}
    >
      <View style={s.body}>
        <Field
          accessibilityLabel={title}
          value={shown(kind, draft)}
          onChangeText={(text) =>
            setDraft(
              kind === 'text' ? text : clean(kind, text).slice(0, maxLength)
            )
          }
          keyboardType={kind === 'text' ? 'default' : 'number-pad'}
          placeholder={placeholder}
          maxLength={kind === 'text' ? maxLength : undefined}
          error={error}
          autoFocus
          trailing={
            unit ? (
              <Text tone="muted" variant="bodyLg">
                {unit}
              </Text>
            ) : undefined
          }
          onSubmitEditing={() => {
            if (!blocked && !loading) onSubmit(raw);
          }}
        />
        <Button
          size="lg"
          disabled={blocked}
          loading={loading}
          onPress={() => onSubmit(raw)}
        >
          {submitLabel}
        </Button>
      </View>
    </Sheet>
  );
}
