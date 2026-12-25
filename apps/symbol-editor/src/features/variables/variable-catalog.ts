import { parseDocument, Scalar, stringify } from 'yaml';

export interface VariableSymbol {
  id: string;
  name: string;
  builtIn: boolean;
  description: string;
  builtIntoVersion: string;
}

export interface VariableCatalog {
  formatVersion: string;
  variables: VariableSymbol[];
}

export const DEFAULT_FORMAT_VERSION = '1.0.0';

/** YAML が変数シンボルのスキーマに従っていないときのエラー */
export class CatalogFormatError extends Error {
  override name = 'CatalogFormatError';
  readonly issues: string[];

  constructor(issues: string[]) {
    super(issues.join('\n'));
    this.issues = issues;
  }
}

const CATALOG_KEYS = ['FormatVersion', 'Data'];
const VARIABLE_KEYS = [
  'Id',
  'Name',
  'BuiltIn',
  'Description',
  'BuiltIntoVersion',
];

type YamlMap = Record<string, unknown>;

export function parseVariableCatalog(text: string): VariableCatalog {
  // YamlDotNet は数値に見える文字列もクォートせずに出力する。
  // 標準のスキーマで読むと `BuiltIntoVersion: 5.10` が数値の 5.1 になるため、
  // failsafe で全スカラーを文字列のまま読み、型はこの関数で解釈する。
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

  const issues = findUnknownKeys(root, CATALOG_KEYS, 'File');
  const formatVersion = readString(root, 'FormatVersion', 'File', issues);
  const variables: VariableSymbol[] = [];

  if (Array.isArray(root.Data)) {
    root.Data.forEach((item: unknown, index) => {
      const where = `Data[${index}]`;
      if (isMap(item)) {
        variables.push(readVariable(item, where, issues));
      } else {
        issues.push(`${where}: must be a mapping.`);
      }
    });
  } else {
    issues.push('File: "Data" must be a list.');
  }

  if (issues.length > 0) {
    throw new CatalogFormatError(issues);
  }
  return { formatVersion, variables };
}

export function serializeVariableCatalog(catalog: VariableCatalog): string {
  const root = {
    FormatVersion: catalog.formatVersion,
    Data: catalog.variables.map((variable) => ({
      Id: variable.id,
      Name: variable.name,
      BuiltIn: variable.builtIn,
      Description: toDescriptionScalar(variable.description),
      BuiltIntoVersion: variable.builtIntoVersion,
    })),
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

export function createVariable(): VariableSymbol {
  return {
    id: crypto.randomUUID(),
    name: '',
    builtIn: true,
    description: '',
    builtIntoVersion: 'N/A',
  };
}

/**
 * 1 行に 1 つずつ書かれた変数名を取り出す。
 * 空行は無視し、既存のシンボルや前の行と重複する名前は除く。
 */
export function parseBulkImport(
  text: string,
  existing: VariableSymbol[],
): { names: string[]; duplicateCount: number } {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const existingNames = new Set(existing.map((v) => v.name));
  const names = [...new Set(lines)].filter((name) => !existingNames.has(name));
  return { names, duplicateCount: lines.length - names.length };
}

export function filterVariablesByName(
  variables: VariableSymbol[],
  query: string,
): VariableSymbol[] {
  const normalized = query.trim().toLowerCase();
  if (normalized === '') return variables;
  return variables.filter((v) => v.name.toLowerCase().includes(normalized));
}

/** Description は、空なら `""`、それ以外はブロック形式 (`|-`) で出力する */
function toDescriptionScalar(description: string): Scalar<string> {
  const scalar = new Scalar(description);
  scalar.type = description === '' ? Scalar.QUOTE_DOUBLE : Scalar.BLOCK_LITERAL;
  return scalar;
}

function readVariable(
  item: YamlMap,
  where: string,
  issues: string[],
): VariableSymbol {
  issues.push(...findUnknownKeys(item, VARIABLE_KEYS, where));
  return {
    id: readString(item, 'Id', where, issues),
    name: readString(item, 'Name', where, issues),
    builtIn: readBoolean(item, 'BuiltIn', where, issues),
    // Description だけは省略可能
    description:
      item.Description == null
        ? ''
        : readString(item, 'Description', where, issues, true),
    builtIntoVersion: readString(item, 'BuiltIntoVersion', where, issues),
  };
}

function readString(
  map: YamlMap,
  key: string,
  where: string,
  issues: string[],
  allowEmpty = false,
): string {
  const value = map[key];
  if (typeof value === 'string' && (allowEmpty || value !== '')) return value;
  issues.push(
    value == null || value === ''
      ? `${where}: "${key}" is required.`
      : `${where}: "${key}" must be a string.`,
  );
  return '';
}

function readBoolean(
  map: YamlMap,
  key: string,
  where: string,
  issues: string[],
): boolean {
  const value = readString(map, key, where, issues).toLowerCase();
  if (value !== '' && value !== 'true' && value !== 'false') {
    issues.push(`${where}: "${key}" must be true or false.`);
  }
  return value === 'true';
}

function findUnknownKeys(
  map: YamlMap,
  knownKeys: string[],
  where: string,
): string[] {
  return Object.keys(map)
    .filter((key) => !knownKeys.includes(key))
    .map((key) => `${where}: unknown property "${key}".`);
}

function isMap(value: unknown): value is YamlMap {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
