import {
  useDeferredValue,
  useEffect,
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
  createVariable,
  DEFAULT_FORMAT_VERSION,
  filterVariablesByName,
  parseVariableCatalog,
  serializeVariableCatalog,
  type VariableSymbol,
} from './variable-catalog';
import { VariableDialog } from './variable-dialog';
import { VariableTable } from './variable-table';

const MAX_VISIBLE_ISSUES = 10;

interface OpenFile {
  name: string;
  formatVersion: string;
  variables: VariableSymbol[];
  /** まだ YAML に保存していない変更があるか */
  dirty: boolean;
  /** 読み込んだ後に追加したシンボルの Id */
  addedIds: ReadonlySet<string>;
  lastAddedId: string | null;
}

const NEW_FILE: OpenFile = {
  name: 'variables.yaml',
  formatVersion: DEFAULT_FORMAT_VERSION,
  variables: [],
  dirty: false,
  addedIds: new Set(),
  lastAddedId: null,
};

interface LoadError {
  fileName: string;
  issues: string[];
}

export function VariablesPage() {
  const [file, setFile] = useState<OpenFile | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  // Id が重複していても対象を取り違えないよう、編集対象はオブジェクトで持つ
  const [editing, setEditing] = useState<VariableSymbol | null>(null);
  const [adding, setAdding] = useState<VariableSymbol | null>(null);
  const [importing, setImporting] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleVariables = useMemo(
    () => filterVariablesByName(file?.variables ?? [], deferredQuery),
    [file, deferredQuery],
  );

  const dirty = file?.dirty ?? false;
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function handleLoadClick() {
    if (dirty) {
      setConfirmingDiscard(true);
    } else {
      fileInputRef.current?.click();
    }
  }

  function appendVariables(added: VariableSymbol[]) {
    setFile((current) => {
      const base = current ?? NEW_FILE;
      return {
        ...base,
        variables: [...base.variables, ...added],
        dirty: true,
        addedIds: new Set([...base.addedIds, ...added.map((v) => v.id)]),
        lastAddedId: added.at(-1)?.id ?? null,
      };
    });
    // 追加したシンボルが検索条件で隠れないようにする
    setQuery('');
  }

  function handleAdd(added: VariableSymbol) {
    appendVariables([added]);
    setAdding(null);
    toast.success(`Added ${added.name}`);
  }

  function handleImport(imported: VariableSymbol[]) {
    appendVariables(imported);
    setImporting(false);
    toast.success(`Imported ${imported.length} symbols`);
  }

  function handleEdit(target: VariableSymbol, edited: VariableSymbol) {
    setFile(
      (current) =>
        current && {
          ...current,
          variables: current.variables.map((v) => (v === target ? edited : v)),
          dirty: true,
        },
    );
    setEditing(null);
    toast.success(`Updated ${edited.name}`);
  }

  function handleDelete(target: VariableSymbol) {
    setFile(
      (current) =>
        current && {
          ...current,
          variables: current.variables.filter((v) => v !== target),
          dirty: true,
        },
    );
    setEditing(null);
    toast.success(`Deleted ${target.name}`);
  }

  function handleSave() {
    if (!file) return;
    downloadText(file.name, serializeVariableCatalog(file));
    setFile({ ...file, dirty: false });
    toast.success(`Saved ${file.name}`);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selected = input.files?.[0];
    if (!selected) return;

    try {
      const catalog = parseVariableCatalog(await selected.text());
      setFile({ ...NEW_FILE, ...catalog, name: selected.name });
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
          <h1 className="text-xl font-semibold">Variables</h1>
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
          <Button onClick={() => setAdding(createVariable())}>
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
              {visibleVariables.length} of {file.variables.length} symbols
            </p>
          </div>
          {visibleVariables.length > 0 ? (
            <VariableTable
              variables={visibleVariables}
              addedIds={file.addedIds}
              lastAddedId={file.lastAddedId}
              onSelect={setEditing}
            />
          ) : (
            <EmptyMessage>
              {file.variables.length === 0
                ? 'This file has no symbols.'
                : 'No symbols match your search.'}
            </EmptyMessage>
          )}
        </>
      ) : (
        <EmptyMessage>
          Load a variable YAML file or add a new symbol.
        </EmptyMessage>
      )}

      {adding && (
        <VariableDialog
          initial={adding}
          onSubmit={handleAdd}
          onClose={() => setAdding(null)}
        />
      )}
      {importing && (
        <BulkImportDialog
          existing={file?.variables ?? NEW_FILE.variables}
          onImport={handleImport}
          onClose={() => setImporting(false)}
        />
      )}
      {editing && (
        <VariableDialog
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
