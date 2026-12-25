import {
  useDeferredValue,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { FolderOpen, ListPlus, Plus, Save } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { downloadText } from '@/lib/download';
import { BulkImportDialog } from './bulk-import-dialog';
import {
  CatalogFormatError,
  filterByName,
  parseCatalog,
  serializeCatalog,
  type SymbolBase,
} from './symbol-catalog';
import { SymbolDialog } from './symbol-dialog';
import type { SymbolKind } from './symbol-kind';
import { SymbolTable } from './symbol-table';
import type { OpenFile, SymbolFileState } from './use-symbol-file';

const MAX_VISIBLE_ISSUES = 10;

interface LoadError {
  fileName: string;
  issues: string[];
}

interface SymbolsPageProps<T extends SymbolBase> {
  kind: SymbolKind<T>;
  state: SymbolFileState<T>;
}

export function SymbolsPage<T extends SymbolBase>({
  kind,
  state: { file, setFile },
}: SymbolsPageProps<T>) {
  const [error, setError] = useState<LoadError | null>(null);
  // Id が重複していても対象を取り違えないよう、編集対象はオブジェクトで持つ
  const [editing, setEditing] = useState<T | null>(null);
  const [adding, setAdding] = useState<T | null>(null);
  const [importing, setImporting] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [scrollToId, setScrollToId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleSymbols = useMemo(
    () => filterByName(file?.symbols ?? [], deferredQuery),
    [file, deferredQuery],
  );
  const dirty = file?.dirty ?? false;
  const handleScrolled = useCallback(() => setScrollToId(null), []);
  // 入力のたびに全行を描画し直さないよう、一覧の要素を使い回す
  const table = useMemo(
    () =>
      file && (
        <SymbolTable
          symbols={visibleSymbols}
          extraColumns={kind.extraColumns}
          addedIds={file.addedIds}
          scrollToId={scrollToId}
          onScrolled={handleScrolled}
          onSelect={setEditing}
        />
      ),
    [file, visibleSymbols, kind, scrollToId, handleScrolled],
  );

  function handleLoadClick() {
    if (dirty) {
      setConfirmingDiscard(true);
    } else {
      fileInputRef.current?.click();
    }
  }

  function appendSymbols(added: T[]) {
    setFile((current) => {
      const base = current ?? createFile<T>(kind);
      return {
        ...base,
        symbols: [...base.symbols, ...added],
        dirty: true,
        addedIds: new Set([...base.addedIds, ...added.map((s) => s.id)]),
      };
    });
    setScrollToId(added.at(-1)?.id ?? null);
    // 追加したシンボルが検索条件で隠れないようにする
    setQuery('');
  }

  function handleAdd(added: T) {
    appendSymbols([added]);
    setAdding(null);
    toast.success(`Added ${added.name}`);
  }

  function handleImport(imported: T[]) {
    appendSymbols(imported);
    setImporting(false);
    toast.success(`Imported ${imported.length} symbols`);
  }

  function handleEdit(target: T, edited: T) {
    setFile(
      (current) =>
        current && {
          ...current,
          symbols: current.symbols.map((s) => (s === target ? edited : s)),
          dirty: true,
        },
    );
    setEditing(null);
    toast.success(`Updated ${edited.name}`);
  }

  function handleDelete(target: T) {
    setFile(
      (current) =>
        current && {
          ...current,
          symbols: current.symbols.filter((s) => s !== target),
          dirty: true,
        },
    );
    setEditing(null);
    toast.success(`Deleted ${target.name}`);
  }

  function handleSave() {
    if (!file) return;
    downloadText(file.name, serializeCatalog(file, kind.codec));
    setFile({ ...file, dirty: false });
    toast.success(`Saved ${file.name}`);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selected = input.files?.[0];
    if (!selected) return;

    try {
      const catalog = parseCatalog(await selected.text(), kind.codec);
      setFile({ ...createFile<T>(kind), ...catalog, name: selected.name });
      setQuery('');
      setError(null);
    } catch (cause) {
      setError({ fileName: selected.name, issues: toIssues(cause) });
    } finally {
      // 同じファイルを続けて選択しても change イベントが発生するようにする
      input.value = '';
    }
  }

  return (
    <div className="space-y-4">
      {/* 長い一覧の途中でも保存や追加ができるよう上端に固定する */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-background py-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">{kind.title}</h1>
          {file && (
            <p className="truncate text-sm text-muted-foreground">
              {file.name}
              {dirty && ' (unsaved changes)'}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleLoadClick}>
            <FolderOpen />
            Load YAML
          </Button>
          <Button variant="outline" disabled={!file} onClick={handleSave}>
            <Save />
            Save YAML
          </Button>
          <Button variant="outline" onClick={() => setImporting(true)}>
            <ListPlus />
            Bulk import
          </Button>
          <Button onClick={() => setAdding(kind.create())}>
            <Plus />
            New symbol
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".yaml,.yml"
          aria-label="YAML file"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {error && <LoadErrorMessage error={error} />}

      {file ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              type="search"
              aria-label="Search by name"
              placeholder="Search by name..."
              className="max-w-sm"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <p role="status" className="text-sm text-muted-foreground">
              {visibleSymbols.length} of {file.symbols.length} symbols
            </p>
          </div>
          {visibleSymbols.length > 0 ? (
            table
          ) : (
            <EmptyMessage>
              {file.symbols.length === 0
                ? 'This file has no symbols.'
                : 'No symbols match your search.'}
            </EmptyMessage>
          )}
        </>
      ) : (
        <EmptyMessage>Load a YAML file or add a new symbol.</EmptyMessage>
      )}

      {adding && (
        <SymbolDialog
          kind={kind}
          initial={adding}
          onSubmit={handleAdd}
          onClose={() => setAdding(null)}
        />
      )}
      {importing && (
        <BulkImportDialog
          kind={kind}
          existing={file?.symbols ?? []}
          onImport={handleImport}
          onClose={() => setImporting(false)}
        />
      )}
      {editing && (
        <SymbolDialog
          kind={kind}
          initial={editing}
          onSubmit={(edited) => handleEdit(editing, edited)}
          onDelete={() => handleDelete(editing)}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={confirmingDiscard}
        onOpenChange={setConfirmingDiscard}
        title="Discard unsaved changes?"
        description="Loading another file replaces the current list. Changes you have not saved will be lost."
        confirmLabel="Discard and load"
        onConfirm={() => fileInputRef.current?.click()}
      />
    </div>
  );
}

function createFile<T extends SymbolBase>(kind: SymbolKind<T>): OpenFile<T> {
  return {
    name: kind.defaultFileName,
    formatVersion: kind.defaultFormatVersion,
    symbols: [],
    dirty: false,
    addedIds: new Set(),
  };
}

function LoadErrorMessage({ error }: { error: LoadError }) {
  const hiddenCount = error.issues.length - MAX_VISIBLE_ISSUES;
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/50 p-4 text-sm text-destructive"
    >
      <p className="font-medium">Could not load {error.fileName}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {error.issues.slice(0, MAX_VISIBLE_ISSUES).map((issue, index) => (
          <li key={index} className="whitespace-pre-wrap">
            {issue}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && <p className="mt-2">and {hiddenCount} more</p>}
    </div>
  );
}

function EmptyMessage({ children }: { children: string }) {
  return (
    <p className="rounded-lg border border-dashed px-4 py-16 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

function toIssues(cause: unknown): string[] {
  if (cause instanceof CatalogFormatError) return cause.issues;
  return [cause instanceof Error ? cause.message : String(cause)];
}
