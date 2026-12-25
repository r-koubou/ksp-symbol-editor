import { useEffect, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from 'cn';
import type { SymbolBase } from './symbol-catalog';
import type { SymbolColumn } from './symbol-kind';

interface SymbolTableProps<T> {
  symbols: T[];
  extraColumns: SymbolColumn<T>[];
  /** 追加したことが分かるよう背景色を変えるシンボルの Id */
  addedIds: ReadonlySet<string>;
  /** この Id の行が表示されたら、その位置までスクロールする */
  scrollToId: string | null;
  onScrolled: () => void;
  onSelect: (symbol: T) => void;
}

export function SymbolTable<T extends SymbolBase>({
  symbols,
  extraColumns,
  addedIds,
  scrollToId,
  onScrolled,
  onSelect,
}: SymbolTableProps<T>) {
  const scrollTargetRef = useRef<HTMLTableRowElement>(null);

  // 検索の解除は遅れて反映されるため、行が現れるまで symbols の変化も待つ
  useEffect(() => {
    if (scrollToId === null || !scrollTargetRef.current) return;
    scrollTargetRef.current.scrollIntoView({ block: 'center' });
    onScrolled();
  }, [scrollToId, symbols, onScrolled]);

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            {extraColumns.map(({ header }) => (
              <TableHead key={header}>{header}</TableHead>
            ))}
            <TableHead>BuiltIn</TableHead>
            <TableHead>BuiltIntoVersion</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {symbols.map((symbol, index) => (
            <TableRow
              // Id の重複したファイルも表示できるよう index を併用する
              key={`${symbol.id}-${index}`}
              ref={symbol.id === scrollToId ? scrollTargetRef : undefined}
              className={cn(
                'cursor-pointer',
                addedIds.has(symbol.id) && 'bg-green-50 hover:bg-green-100',
              )}
              onClick={() => onSelect(symbol)}
            >
              <TableCell className="align-top font-mono">
                {/* キーボード操作用。クリックは行の onClick で処理する */}
                <button
                  type="button"
                  className="cursor-pointer rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {symbol.name || '(unnamed)'}
                </button>
              </TableCell>
              {extraColumns.map(({ header, value }) => (
                <TableCell
                  key={header}
                  className="align-top font-mono whitespace-pre-line"
                >
                  {/* 空白のない長いデータ型でも折り返し、Description の幅を確保する */}
                  <div className="w-max max-w-72 wrap-anywhere">
                    {value(symbol)}
                  </div>
                </TableCell>
              ))}
              <TableCell className="align-top">
                {symbol.builtIn ? 'Yes' : 'No'}
              </TableCell>
              <TableCell className="align-top whitespace-normal">
                {symbol.builtIntoVersion}
              </TableCell>
              <TableCell className="min-w-64 align-top whitespace-pre-line text-muted-foreground">
                {/* 長い説明で行が高くなりすぎないようにする。全文は編集画面で見られる */}
                <div className="line-clamp-4">{symbol.description}</div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
