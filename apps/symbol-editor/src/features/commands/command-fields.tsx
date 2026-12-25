import { ArgumentsField } from '../symbols/arguments-field';
import { DataTypeField } from '../symbols/data-type-field';
import { createArgument } from '../symbols/symbol-argument';
import type { ExtraFieldsProps } from '../symbols/symbol-kind';
import type { CommandSymbol } from './command-kind';

export function CommandFields({
  draft,
  onChange,
  showErrors,
}: ExtraFieldsProps<CommandSymbol>) {
  return (
    <>
      <DataTypeField
        label="ReturnType"
        value={draft.returnType}
        onChange={(returnType) => onChange({ returnType })}
        showErrors={showErrors}
        warnCompilerTypes
      />
      <ArgumentsField
        label="Arguments"
        create={createArgument}
        value={draft.arguments}
        onChange={(value) => onChange({ arguments: value })}
      />
    </>
  );
}
