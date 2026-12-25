import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTypeField } from '../symbols/data-type-field';
import type { ExtraFieldsProps } from '../symbols/symbol-kind';
import { ArgumentDialog } from './argument-dialog';
import type { CommandArgument, CommandSymbol } from './command-kind';

const NEW_ARGUMENT: CommandArgument = {
  name: '',
  dataType: '',
  description: '',
};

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
      />
      <ArgumentsField
        value={draft.arguments}
        onChange={(value) => onChange({ arguments: value })}
      />
    </>
  );
}

function ArgumentsField({
  value,
  onChange,
}: {
  value: CommandArgument[];
  onChange: (value: CommandArgument[]) => void;
}) {
  /** 編集中の引数の位置。末尾の次なら新規追加 */
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function move(from: number, to: number) {
    const moved = value.toSpliced(from, 1);
    moved.splice(to, 0, value[from]);
    onChange(moved);
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm leading-none font-medium">Arguments</legend>
      {value.length === 0 ? (
        <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
          No arguments
        </p>
      ) : (
        <ol className="divide-y rounded-md border">
          {value.map((argument, index) => (
            <li key={index} className="flex items-start gap-2 p-2 pl-3">
              <div className="min-w-0 flex-1 py-1 text-sm">
                <p className="font-mono break-all">
                  {argument.name || '(unnamed)'}
                  <span className="text-muted-foreground">
                    : {argument.dataType}
                  </span>
                </p>
                <p className="line-clamp-2 text-muted-foreground">
                  {argument.description}
                </p>
              </div>
              <div className="flex shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Move ${argument.name} up`}
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Move ${argument.name} down`}
                  disabled={index === value.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${argument.name}`}
                  onClick={() => setEditingIndex(index)}
                >
                  <Pencil />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${argument.name}`}
                  onClick={() => onChange(value.toSpliced(index, 1))}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setEditingIndex(value.length)}
      >
        <Plus />
        Add argument
      </Button>
      {editingIndex !== null && (
        <ArgumentDialog
          initial={value[editingIndex] ?? NEW_ARGUMENT}
          isNew={editingIndex === value.length}
          onSubmit={(argument) => {
            onChange(value.toSpliced(editingIndex, 1, argument));
            setEditingIndex(null);
          }}
          onClose={() => setEditingIndex(null)}
        />
      )}
    </fieldset>
  );
}
