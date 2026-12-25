import { useState, type FormEvent } from 'react';
import { cn } from 'cn';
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
import { RequiredError } from './required-error';
import type { SymbolBase } from './symbol-catalog';
import type { SymbolKind } from './symbol-kind';

interface SymbolDialogProps<T extends SymbolBase> {
  kind: SymbolKind<T>;
  /** 編集前の値。新規追加のときは初期値 */
  initial: T;
  onSubmit: (symbol: T) => void;
  onClose: () => void;
  /** 既存のシンボルを編集するときだけ指定する */
  onDelete?: () => void;
}

export function SymbolDialog<T extends SymbolBase>({
  kind,
  initial,
  onSubmit,
  onClose,
  onDelete,
}: SymbolDialogProps<T>) {
  const [draft, setDraft] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const { ExtraFields, finalizeExtra } = kind;
  const name = draft.name.trim();
  const builtIntoVersion = draft.builtIntoVersion.trim();
  const nameMissing = submitted && name === '';
  const versionMissing = submitted && builtIntoVersion === '';

  function update(changes: Partial<T>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (name === '' || builtIntoVersion === '') return;
    const finalized = finalizeExtra ? finalizeExtra(draft) : draft;
    if (finalized === null) return;
    onSubmit({ ...finalized, name, builtIntoVersion });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={cn(
          'max-h-[calc(100dvh-2rem)] overflow-y-auto',
          ExtraFields && 'sm:max-w-2xl',
        )}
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
            <Label htmlFor="symbol-name">Name</Label>
            <Input
              id="symbol-name"
              className="font-mono"
              placeholder={kind.namePlaceholder}
              autoComplete="off"
              spellCheck={false}
              value={draft.name}
              onChange={(event) =>
                update({ name: event.target.value } as Partial<T>)
              }
              aria-invalid={nameMissing}
              aria-describedby="symbol-name-error"
            />
            <RequiredError id="symbol-name-error" visible={nameMissing} />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="symbol-built-in"
              checked={draft.builtIn}
              onCheckedChange={(checked) =>
                update({ builtIn: checked === true } as Partial<T>)
              }
            />
            <Label htmlFor="symbol-built-in">BuiltIn</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="symbol-version">BuiltIntoVersion</Label>
            <Input
              id="symbol-version"
              placeholder="N/A"
              autoComplete="off"
              value={draft.builtIntoVersion}
              onChange={(event) =>
                update({ builtIntoVersion: event.target.value } as Partial<T>)
              }
              aria-invalid={versionMissing}
              aria-describedby="symbol-version-error"
            />
            <RequiredError id="symbol-version-error" visible={versionMissing} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="symbol-description">Description</Label>
            <Textarea
              id="symbol-description"
              className="max-h-80 min-h-32"
              placeholder="(optional)"
              value={draft.description}
              onChange={(event) =>
                update({ description: event.target.value } as Partial<T>)
              }
            />
          </div>
          {ExtraFields && (
            <ExtraFields
              draft={draft}
              onChange={update}
              showErrors={submitted}
            />
          )}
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
