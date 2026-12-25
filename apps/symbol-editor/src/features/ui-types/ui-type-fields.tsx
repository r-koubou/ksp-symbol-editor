import { Label } from '@/components/ui/label';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { ArgumentsField } from '../symbols/arguments-field';
import { CheckboxField } from '../symbols/checkbox-field';
import { CompilerTypeWarning } from '../symbols/compiler-type-warning';
import { DATA_TYPES } from '../symbols/data-type';
import { createArgument } from '../symbols/symbol-argument';
import type { ExtraFieldsProps } from '../symbols/symbol-kind';
import type { UiTypeSymbol } from './ui-type-kind';

// UI 型の変数が持つ値の型なので、UI 型自体は選択肢に含めない
const VARIABLE_TYPES = DATA_TYPES.filter(({ value }) => value !== 'ui_*');

export function UiTypeFields({
  draft,
  onChange,
}: ExtraFieldsProps<UiTypeSymbol>) {
  const isListed = VARIABLE_TYPES.some((t) => t.value === draft.variableType);

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="ui-type-variable-type">VariableType</Label>
        <NativeSelect
          id="ui-type-variable-type"
          value={draft.variableType}
          onChange={(event) => onChange({ variableType: event.target.value })}
        >
          {/* 選択肢にない値を読み込んだときも、その値を保てるようにする */}
          {!isListed && (
            <NativeSelectOption value={draft.variableType}>
              {draft.variableType || '(empty)'}
            </NativeSelectOption>
          )}
          {VARIABLE_TYPES.map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {value} ({label})
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <CompilerTypeWarning value={draft.variableType} />
      </div>
      <CheckboxField
        label="RequireInitializer"
        checked={draft.requireInitializer}
        onChange={(requireInitializer) => onChange({ requireInitializer })}
      />
      <ArgumentsField
        label="InitializerArguments"
        value={draft.initializerArguments}
        onChange={(value) => onChange({ initializerArguments: value })}
        create={createArgument}
        warnCompilerTypes
      />
    </>
  );
}
