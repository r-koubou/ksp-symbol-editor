import {
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CatalogFormatError,
  filterVariablesByName,
  parseVariableCatalog,
  type VariableSymbol,
} from './variable-catalog';
import { VariableTable } from './variable-table';

const MAX_VISIBLE_ISSUES = 10;

interface LoadedFile {
  name: string;
  variables: VariableSymbol[];
}

interface LoadError {
  fileName: string;
  issues: string[];
}

export function VariablesPage() {
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleVariables = useMemo(
    () => filterVariablesByName(file?.variables ?? [], deferredQuery),
    [file, deferredQuery],
  );

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selected = input.files?.[0];
    if (!selected) return;

    try {
      const { variables } = parseVariableCatalog(await selected.text());
      setFile({ name: selected.name, variables });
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">Variables</h1>
          {file && (
            <p className="truncate text-sm text-muted-foreground">
              {file.name}
            </p>
          )}
        </div>
        <Button onClick={() => fileInputRef.current?.click()}>
          <FolderOpen />
          Load YAML
        </Button>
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
            <VariableTable variables={visibleVariables} />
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
          Load a variable YAML file to see its symbols.
        </EmptyMessage>
      )}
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
