import type { ArgumentExtraFieldsProps } from '../symbols/argument-dialog';
import { ArgumentsField } from '../symbols/arguments-field';
import { CheckboxField } from '../symbols/checkbox-field';
import { createArgument } from '../symbols/symbol-argument';
import type { ExtraFieldsProps } from '../symbols/symbol-kind';
import type { CallbackArgument, CallbackSymbol } from './callback-kind';

export function CallbackFields({
  draft,
  onChange,
}: ExtraFieldsProps<CallbackSymbol>) {
  return (
    <>
      <CheckboxField
        label="AllowMultipleDeclaration"
        checked={draft.allowMultipleDeclaration}
        onChange={(allowMultipleDeclaration) =>
          onChange({ allowMultipleDeclaration })
        }
      />
      <ArgumentsField
        label="Arguments"
        value={draft.arguments}
        onChange={(value) => onChange({ arguments: value })}
        create={() => ({ ...createArgument(), requiredDeclare: true })}
        note={(argument) =>
          argument.requiredDeclare ? 'declare required' : 'declare optional'
        }
        ExtraFields={CallbackArgumentFields}
      />
    </>
  );
}

function CallbackArgumentFields({
  draft,
  onChange,
}: ArgumentExtraFieldsProps<CallbackArgument>) {
  return (
    <CheckboxField
      label="RequiredDeclare"
      checked={draft.requiredDeclare}
      onChange={(requiredDeclare) => onChange({ requiredDeclare })}
    />
  );
}
