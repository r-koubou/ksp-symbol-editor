import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { SymbolCatalog } from './symbol-catalog';

export interface OpenFile<T> extends SymbolCatalog<T> {
  name: string;
  /** まだ YAML に保存していない変更があるか */
  dirty: boolean;
  /** 読み込んだ後に追加したシンボルの Id */
  addedIds: ReadonlySet<string>;
}

export interface SymbolFileState<T> {
  file: OpenFile<T> | null;
  setFile: Dispatch<SetStateAction<OpenFile<T> | null>>;
}

/**
 * 開いているファイルの状態。
 * ページを切り替えても編集内容を失わないよう、ページより上の階層で使う。
 */
export function useSymbolFile<T>(): SymbolFileState<T> {
  const [file, setFile] = useState<OpenFile<T> | null>(null);
  const dirty = file?.dirty ?? false;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return { file, setFile };
}
