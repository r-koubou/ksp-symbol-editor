import type { ComponentType } from 'react';
import type { SymbolBase, SymbolCodec } from './symbol-catalog';

export interface SymbolColumn<T> {
  header: string;
  value: (symbol: T) => string;
}

export interface ExtraFieldsProps<T> {
  draft: T;
  onChange: (changes: Partial<T>) => void;
  /** 未入力の必須項目にエラーを表示するか */
  showErrors: boolean;
}

/** シンボルの種類ごとに異なる部分の定義 */
export interface SymbolKind<T extends SymbolBase> {
  title: string;
  /** Bulk Import の説明文で使う、種類の名前 */
  noun: string;
  namePlaceholder: string;
  defaultFileName: string;
  defaultFormatVersion: string;
  codec: SymbolCodec<T>;
  create: () => T;
  createFromName: (name: string) => T;
  /** 一覧で Name の次に表示する、種類に固有の列 */
  extraColumns: SymbolColumn<T>[];
  /** 編集ダイアログに表示する、種類に固有の入力欄 */
  ExtraFields?: ComponentType<ExtraFieldsProps<T>>;
  /** 種類に固有の入力値を整えて返す。必須項目が未入力なら null を返す */
  finalizeExtra?: (draft: T) => T | null;
}
