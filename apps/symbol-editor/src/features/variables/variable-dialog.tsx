import { useState, type FormEvent } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { VariableSymbol } from './variable-catalog';

interface VariableDialogProps {
  /** 編集前の値。新規追加のときは初期値 */
  initial: VariableSymbol;
  onSubmit: (variable: VariableSymbol) => void;
  onClose: () => void;
  /** 既存のシンボルを編集するときだけ指定する */
  onDelete?: () => void;
}

export function VariableDialog({
  initial,
  onSubmit,
  onClose,
  onDelete,
}: VariableDialogProps) {
  const [draft, setDraft] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const name = draft.name.trim();
  const builtIntoVersion = draft.builtIntoVersion.trim();
  const nameMissing = submitted && name === '';
  const versionMissing = submitted && builtIntoVersion === '';

  function update(changes: Partial<VariableSymbol>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (name === '' || builtIntoVersion === '') return;
    onSubmit({ ...draft, name, builtIntoVersion });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        // 誤って外側をクリックしたときに入力内容を失わないようにする
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{onDelete ? 'Edit symbol' : 'New symbol'}</DialogTitle>
          <DialogDescription className="font-mono text-xs break-all">
            {draft.id}
          </DialogDescription>
        </DialogHeader>
        <form noValidate className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="variable-name">Name</Label>
            <Input
              id="variable-name"
              className="font-mono"
              placeholder="$variable_name"
              autoComplete="off"
              spellCheck={false}
              value={draft.name}
              onChange={(event) => update({ name: event.target.value })}
              aria-invalid={nameMissing}
              aria-describedby="variable-name-error"
            />
            <RequiredError id="variable-name-error" visible={nameMissing} />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="variable-built-in"
              checked={draft.builtIn}
              onCheckedChange={(checked) =>
                update({ builtIn: checked === true })
              }
            />
            <Label htmlFor="variable-built-in">BuiltIn</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="variable-version">BuiltIntoVersion</Label>
            <Input
              id="variable-version"
              placeholder="N/A"
              autoComplete="off"
              value={draft.builtIntoVersion}
              onChange={(event) =>
                update({ builtIntoVersion: event.target.value })
              }
              aria-invalid={versionMissing}
              aria-describedby="variable-version-error"
            />
            <RequiredError
              id="variable-version-error"
              visible={versionMissing}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="variable-description">Description</Label>
            <Textarea
              id="variable-description"
              className="max-h-80 min-h-32"
              placeholder="(optional)"
              value={draft.description}
              onChange={(event) => update({ description: event.target.value })}
            />
          </div>
          <DialogFooter>
            {onDelete && (
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:text-destructive sm:mr-auto"
                onClick={() => setConfirmingDelete(true)}
              >
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{onDelete ? 'Apply' : 'Add'}</Button>
          </DialogFooter>
        </form>
        {onDelete && (
          <ConfirmDialog
            open={confirmingDelete}
            onOpenChange={setConfirmingDelete}
            title="Delete this symbol?"
            description={`${initial.name} will be removed from the list.`}
            confirmLabel="Delete"
            onConfirm={onDelete}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function RequiredError({ id, visible }: { id: string; visible: boolean }) {
  return (
    <p id={id} className="text-sm text-destructive empty:hidden">
      {visible && 'This field is required.'}
    </p>
  );
}
