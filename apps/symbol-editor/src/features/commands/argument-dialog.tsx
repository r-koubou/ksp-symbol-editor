import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { normalizeDataTypes } from '../symbols/data-type';
import { DataTypeField } from '../symbols/data-type-field';
import { RequiredError } from '../symbols/required-error';
import type { CommandArgument } from './command-kind';

interface ArgumentDialogProps {
  initial: CommandArgument;
  isNew: boolean;
  onSubmit: (argument: CommandArgument) => void;
  onClose: () => void;
}

export function ArgumentDialog({
  initial,
  isNew,
  onSubmit,
  onClose,
}: ArgumentDialogProps) {
  const [draft, setDraft] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const name = draft.name.trim();
  const dataType = normalizeDataTypes(draft.dataType);
  const nameMissing = submitted && name === '';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // React のイベントは Portal を越えて伝わるため、外側のフォームの送信を防ぐ
    event.stopPropagation();
    setSubmitted(true);
    if (name === '' || dataType === '') return;
    onSubmit({ ...draft, name, dataType });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
        aria-describedby={undefined}
        // 誤って外側をクリックしたときに入力内容を失わないようにする
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{isNew ? 'New argument' : 'Edit argument'}</DialogTitle>
        </DialogHeader>
        <form noValidate className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="argument-name">Name</Label>
            <Input
              id="argument-name"
              className="font-mono"
              autoComplete="off"
              spellCheck={false}
              value={draft.name}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
              aria-invalid={nameMissing}
              aria-describedby="argument-name-error"
            />
            <RequiredError id="argument-name-error" visible={nameMissing} />
          </div>
          <DataTypeField
            label="DataType"
            value={draft.dataType}
            onChange={(value) => setDraft({ ...draft, dataType: value })}
            showErrors={submitted}
          />
          <div className="space-y-2">
            <Label htmlFor="argument-description">Description</Label>
            <Textarea
              id="argument-description"
              className="max-h-60"
              placeholder="(optional)"
              value={draft.description}
              onChange={(event) =>
                setDraft({ ...draft, description: event.target.value })
              }
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{isNew ? 'Add' : 'Apply'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
