import { describe, expect, it } from 'vitest';
import {
  findTypesIgnoredByCompiler,
  findUnknownDataTypes,
  normalizeDataTypes,
  toggleDataType,
} from './data-type';

describe('data types', () => {
  it('adds and removes a type, keeping the others', () => {
    expect(toggleDataType('', 'I')).toBe('I');
    expect(toggleDataType('I || ui_label', 'S[]')).toBe('I||ui_label||S[]');
    expect(toggleDataType('I||I[]||S', 'I')).toBe('I[]||S');
  });

  it('normalizes spaces and stray separators', () => {
    expect(normalizeDataTypes(' I || S[] || ')).toBe('I||S[]');
    expect(normalizeDataTypes(' || ')).toBe('');
  });

  it('finds types outside the notation', () => {
    expect(findUnknownDataTypes('V||K[]||ui_*||ui_label||*')).toEqual([]);
    expect(findUnknownDataTypes('int||I|S||V[]')).toEqual([
      'int',
      'I|S',
      'V[]',
    ]);
  });

  it('finds types that KSPCompiler ignores', () => {
    expect(
      findTypesIgnoredByCompiler('V||I||R||S||B||P||K||I[]||R[]||S[]||*'),
    ).toEqual([]);
    expect(findTypesIgnoredByCompiler('I||B[]||K[]||ui_*||ui_label')).toEqual([
      'B[]',
      'K[]',
      'ui_*',
      'ui_label',
    ]);
  });
});
