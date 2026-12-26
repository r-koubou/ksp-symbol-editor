import { parseDocument, Scalar, stringify } from 'yaml';

/** すべての種類のシンボルに共通する項目 */
export interface SymbolBase {
  id: string;
  name: string;
  builtIn: boolean;
  description: string;
  builtIntoVersion: string;
}

export interface SymbolCatalog<T> {
  formatVersion: string;
  symbols: T[];
}

/** シンボルと YAML の 1 項目を相互に変換する */
export interface SymbolCodec<T> {
  read: (item: ItemReader) => T;
  write: (symbol: T) => object;
}

/** YAML がシンボルのスキーマに従っていないときのエラー */
export class CatalogFormatError extends Error {
  override name = 'CatalogFormatError';
  readonly issues: string[];

  constructor(issues: string[]) {
    super(issues.join('\n'));
    this.issues = issues;
  }
}

/**
 * YAML のマッピングから値を読む。問題は例外にせず issues に集める。
 * 一度も読まれなかったプロパティは、finish で未知のプロパティとして報告する。
 */
export class ItemReader {
  readonly #map: Record<string, unknown>;
  readonly #where: string;
  readonly #issues: string[];
  readonly #readKeys = new Set<string>();

  constructor(map: Record<string, unknown>, where: string, issues: string[]) {
    this.#map = map;
    this.#where = where;
    this.#issues = issues;
  }

  string(key: string): string {
    if (!this.#has(key)) {
      this.#report(`"${key}" is required.`);
      return '';
    }
    return this.optionalString(key);
  }

  /** プロパティ自体がなければ fallback を返す */
  optionalString(key: string, fallback = ''): string {
    if (!this.#has(key)) return fallback;
    const value = this.#get(key) ?? '';
    if (typeof value === 'string') return value;
    this.#report(`"${key}" must be a string.`);
    return '';
  }

  boolean(key: string): boolean {
    const hasValue = this.#has(key);
    const value = this.string(key).toLowerCase();
    if (hasValue && value !== 'true' && value !== 'false') {
      this.#report(`"${key}" must be true or false.`);
    }
    return value === 'true';
  }

  list<T>(key: string, readItem: (item: ItemReader) => T): T[] {
    const value = this.#has(key) ? this.#get(key) : undefined;
    if (!Array.isArray(value)) {
      this.#report(`"${key}" must be a list.`);
      return [];
    }
    return value.flatMap((item: unknown, index) => {
      const parent = this.#where === '' ? '' : `${this.#where}.`;
      const where = `${parent}${key}[${index}]`;
      if (!isMap(item)) {
        this.#issues.push(`${where}: must be a mapping.`);
        return [];
      }
      const reader = new ItemReader(item, where, this.#issues);
      const result = readItem(reader);
      reader.finish();
      return [result];
    });
  }

  finish() {
    for (const key of Object.keys(this.#map)) {
      if (!this.#readKeys.has(key)) this.#report(`unknown property "${key}".`);
    }
  }

  #has(key: string): boolean {
    return Object.hasOwn(this.#map, key);
  }

  #get(key: string): unknown {
    this.#readKeys.add(key);
    return this.#map[key];
  }

  #report(message: string) {
    this.#issues.push(`${this.#where || 'File'}: ${message}`);
  }
}

export function parseCatalog<T>(
  text: string,
  codec: SymbolCodec<T>,
): SymbolCatalog<T> {
  // YamlDotNet は数値に見える文字列もクォートせずに出力する。
  // 標準のスキーマで読むと `BuiltIntoVersion: 5.10` が数値の 5.1 になるため、
  // failsafe で全スカラーを文字列のまま読み、型は ItemReader で解釈する。
  const document = parseDocument(text, { schema: 'failsafe' });
  if (document.errors.length > 0) {
    throw new CatalogFormatError(document.errors.map((e) => e.message));
  }

  const root: unknown = document.toJS();
  if (!isMap(root)) {
    throw new CatalogFormatError([
      'The file must contain FormatVersion and Data.',
    ]);
  }

  const issues: string[] = [];
  const reader = new ItemReader(root, '', issues);
  const formatVersion = reader.string('FormatVersion');
  const symbols = reader.list('Data', codec.read);
  reader.finish();

  if (issues.length > 0) {
    throw new CatalogFormatError(issues);
  }
  return { formatVersion, symbols };
}

export function serializeCatalog<T>(
  catalog: SymbolCatalog<T>,
  codec: SymbolCodec<T>,
): string {
  const root = {
    FormatVersion: catalog.formatVersion,
    Data: catalog.symbols.map(codec.write),
  };
  return stringify(root, {
    // 読み込み側の YamlDotNet は YAML 1.1 なので、yes や on などもクォートする
    schema: 'yaml-1.1',
    singleQuote: true,
    // 長い行を折り返さない
    lineWidth: 0,
    // 同じ値が複数あってもアンカーを使わない
    aliasDuplicateObjects: false,
  });
}

/** Description は、空なら `""`、それ以外はブロック形式 (`|-`) で出力する */
export function toDescriptionScalar(description: string): Scalar<string> {
  const scalar = new Scalar(description);
  scalar.type = description === '' ? Scalar.QUOTE_DOUBLE : Scalar.BLOCK_LITERAL;
  return scalar;
}

export function createSymbolBase(name = '', description = ''): SymbolBase {
  return {
    id: crypto.randomUUID(),
    name,
    builtIn: true,
    description,
    builtIntoVersion: 'N/A',
  };
}

/**
 * 1 行に 1 つずつ書かれたシンボル名を取り出す。
 * 空行は無視し、既存のシンボルや前の行と重複する名前は除く。
 */
export function parseBulkImport(
  text: string,
  existing: SymbolBase[],
): { names: string[]; duplicateCount: number } {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const existingNames = new Set(existing.map((s) => s.name));
  const names = [...new Set(lines)].filter((name) => !existingNames.has(name));
  return { names, duplicateCount: lines.length - names.length };
}

export function filterByName<T extends SymbolBase>(
  symbols: T[],
  query: string,
): T[] {
  const normalized = query.trim().toLowerCase();
  if (normalized === '') return symbols;
  return symbols.filter((s) => s.name.toLowerCase().includes(normalized));
}

function isMap(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
