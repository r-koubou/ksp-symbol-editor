export const DATA_TYPES = [
  { value: 'V', label: 'Void' },
  { value: 'I', label: 'Integer' },
  { value: 'R', label: 'Real' },
  { value: 'S', label: 'String' },
  { value: 'B', label: 'Boolean' },
  { value: 'P', label: 'Preprocessor' },
  { value: 'K', label: 'PGS Key' },
  { value: 'I[]', label: 'Integer array' },
  { value: 'R[]', label: 'Real array' },
  { value: 'S[]', label: 'String array' },
  { value: 'B[]', label: 'Boolean array' },
  { value: 'K[]', label: 'PGS Key array' },
  { value: 'ui_*', label: 'Any UI type' },
  { value: '*', label: 'Any type' },
];

const SEPARATOR = '||';
const KNOWN_TYPES = new Set(DATA_TYPES.map(({ value }) => value));

/** `I||S[]` のような表記を個々のデータ型に分ける */
export function splitDataTypes(text: string): string[] {
  return text
    .split(SEPARATOR)
    .map((type) => type.trim())
    .filter((type) => type !== '');
}

/** 前後の空白や余分な区切り文字を取り除く */
export function normalizeDataTypes(text: string): string {
  return splitDataTypes(text).join(SEPARATOR);
}

/** 指定したデータ型を加える。すでに含まれていれば取り除く */
export function toggleDataType(text: string, type: string): string {
  const types = splitDataTypes(text);
  const toggled = types.includes(type)
    ? types.filter((t) => t !== type)
    : [...types, type];
  return toggled.join(SEPARATOR);
}

/** 表記の一覧にないデータ型を返す。`ui_label` など特定の UI 型は認める */
export function findUnknownDataTypes(text: string): string[] {
  return splitDataTypes(text).filter(
    (type) => !KNOWN_TYPES.has(type) && !/^ui_\w+$/.test(type),
  );
}
