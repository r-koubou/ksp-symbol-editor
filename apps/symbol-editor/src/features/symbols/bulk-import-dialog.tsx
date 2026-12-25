import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { parseBulkImport, type SymbolBase } from './symbol-catalog';
import type { SymbolKind } from './symbol-kind';

interface BulkImportDialogProps<T extends SymbolBase> {
  kind: SymbolKind<T>;
  existing: T[];
  onImport: (symbols: T[]) => void;
  onClose: () => void;
}

export function BulkImportDialog<T extends SymbolBase>({
  kind,
  existing,
  onImport,
  onClose,
}: BulkImportDialogProps<T>) {
  const [text, setText] = useState('');
  const { names, duplicateCount } = useMemo(
    () => parseBulkImport(text, existing),
    [text, existing],
  );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onImport(names.map(kind.createFromName));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        // 誤って外側をクリックしたときに入力内容を失わないようにする
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Bulk import</DialogTitle>
          <DialogDescription>
            Enter one {kind.noun} name per line. Names already in the list are
            skipped.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="bulk-import-names">Names</Label>
            <Textarea
              id="bulk-import-names"
              className="h-64 font-mono"
              placeholder={kind.namePlaceholder}
              spellCheck={false}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <p role="status" className="text-sm text-muted-foreground">
              {names.length} to import
              {duplicateCount > 0 && `, ${duplicateCount} duplicates skipped`}
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={names.length === 0}>
              Import
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
