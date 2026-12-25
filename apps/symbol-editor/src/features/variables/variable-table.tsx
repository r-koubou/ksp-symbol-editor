import { memo, useEffect, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from 'cn';
import type { VariableSymbol } from './variable-catalog';

interface VariableTableProps {
  variables: VariableSymbol[];
  /** 追加したことが分かるよう背景色を変えるシンボルの Id */
  addedIds: ReadonlySet<string>;
  /** 最後に追加したシンボルの Id。表示されたら一度だけスクロールする */
  lastAddedId: string | null;
  onSelect: (variable: VariableSymbol) => void;
}

export const VariableTable = memo(function VariableTable({
  variables,
  addedIds,
  lastAddedId,
  onSelect,
}: VariableTableProps) {
  const lastAddedRowRef = useRef<HTMLTableRowElement>(null);
  const scrolledIdRef = useRef<string | null>(null);

  // 検索の解除は遅れて反映されるため、行が現れるまで variables の変化も待つ
  useEffect(() => {
    if (lastAddedId === scrolledIdRef.current || !lastAddedRowRef.current) {
      return;
    }
    lastAddedRowRef.current.scrollIntoView({ block: 'center' });
    scrolledIdRef.current = lastAddedId;
  }, [lastAddedId, variables]);

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>BuiltIn</TableHead>
            <TableHead>BuiltIntoVersion</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variables.map((variable, index) => (
            <TableRow
              // Id の重複したファイルも表示できるよう index を併用する
              key={`${variable.id}-${index}`}
              ref={variable.id === lastAddedId ? lastAddedRowRef : undefined}
              className={cn(
                'cursor-pointer',
                addedIds.has(variable.id) && 'bg-green-50 hover:bg-green-100',
              )}
              onClick={() => onSelect(variable)}
            >
              <TableCell className="align-top font-mono">
                {/* キーボード操作用。クリックは行の onClick で処理する */}
                <button
                  type="button"
                  className="cursor-pointer rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {variable.name}
                </button>
              </TableCell>
              <TableCell className="align-top">
                {variable.builtIn ? 'Yes' : 'No'}
              </TableCell>
              <TableCell className="align-top">
                {variable.builtIntoVersion}
              </TableCell>
              <TableCell className="min-w-64 whitespace-pre-line text-muted-foreground">
                {variable.description}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
});
