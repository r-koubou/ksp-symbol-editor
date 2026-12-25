import { describe, expect, it } from 'vitest';
import {
  CatalogFormatError,
  filterVariablesByName,
  parseBulkImport,
  serializeVariableCatalog,
  parseVariableCatalog,
} from './variable-catalog';

const VALID_YAML = `FormatVersion: 1.0.0
Data:
  - Id: 11111111-1111-1111-1111-111111111111
    Name: $ENGINE_PAR_VOLUME
    BuiltIn: true
    Description: |-
      first line

      second: line
    BuiltIntoVersion: 5.10
  - Id: 22222222-2222-2222-2222-222222222222
    Name: '%CC'
    BuiltIn: false
    Description: ""
    BuiltIntoVersion: N/A
`;

function issuesOf(text: string): string[] {
  try {
    parseVariableCatalog(text);
  } catch (error) {
    if (error instanceof CatalogFormatError) return error.issues;
    throw error;
  }
  return [];
}

describe('parseVariableCatalog', () => {
  it('reads every field without converting number-like strings', () => {
    expect(parseVariableCatalog(VALID_YAML)).toEqual({
      formatVersion: '1.0.0',
      variables: [
        {
          id: '11111111-1111-1111-1111-111111111111',
          name: '$ENGINE_PAR_VOLUME',
          builtIn: true,
          description: 'first line\n\nsecond: line',
          builtIntoVersion: '5.10',
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          name: '%CC',
          builtIn: false,
          description: '',
          builtIntoVersion: 'N/A',
        },
      ],
    });
  });

  it('accepts CRLF, an empty list and a missing Description', () => {
    expect(
      parseVariableCatalog('FormatVersion: 1.0.0\r\nData: []\r\n').variables,
    ).toEqual([]);
    const yaml = VALID_YAML.replace('    Description: ""\n', '');
    expect(
      parseVariableCatalog(yaml.replaceAll('\n', '\r\n')).variables,
    ).toEqual(parseVariableCatalog(VALID_YAML).variables);
  });

  it('reports the location of missing, unknown and invalid properties', () => {
    const yaml = VALID_YAML.replace('    Name: $ENGINE_PAR_VOLUME\n', '')
      .replace('BuiltIn: false', 'BuiltIn: maybe')
      .replace('Description: ""', 'ReturnType: I');
    expect(issuesOf(yaml)).toEqual([
      'Data[0]: "Name" is required.',
      'Data[1]: unknown property "ReturnType".',
      'Data[1]: "BuiltIn" must be true or false.',
    ]);
  });

  it.each(['', 'just text', 'Data: [', 'FormatVersion: 1.0.0\nData: text'])(
    'rejects a file that is not a catalog: %j',
    (text) => {
      expect(issuesOf(text)).not.toEqual([]);
    },
  );
});

describe('serializeVariableCatalog', () => {
  it('writes the layout used by the existing data files', () => {
    expect(serializeVariableCatalog(parseVariableCatalog(VALID_YAML))).toBe(
      VALID_YAML.replace('BuiltIntoVersion: 5.10', "BuiltIntoVersion: '5.10'"),
    );
  });

  it('writes an empty catalog that can be read back', () => {
    const catalog = { formatVersion: '1.0.0', variables: [] };
    expect(parseVariableCatalog(serializeVariableCatalog(catalog))).toEqual(
      catalog,
    );
  });

  it.each([
    'yes',
    'null',
    '~',
    '0x10',
    '1:30',
    '?REAL_ARRAY',
    '!STRING_ARRAY',
    '@text',
    "it's # not: a comment",
    '- item',
    '  indented first line\nsecond',
    'trailing newline\n',
    'line\n\n\nafter blank lines',
    'long '.repeat(50) + 'end',
    '日本語の説明',
  ])('preserves %j', (text) => {
    const catalog = {
      formatVersion: '1.0.0',
      variables: [
        {
          id: '11111111-1111-1111-1111-111111111111',
          name: text,
          builtIn: true,
          description: text,
          builtIntoVersion: text,
        },
      ],
    };
    expect(parseVariableCatalog(serializeVariableCatalog(catalog))).toEqual(
      catalog,
    );
  });
});

describe('parseBulkImport', () => {
  const { variables } = parseVariableCatalog(VALID_YAML);

  it('reads one trimmed name per line, skipping blanks and duplicates', () => {
    expect(
      parseBulkImport('  $B \r\n\r\n$A\n%CC\n$B\n$b\n', variables),
    ).toEqual({ names: ['$B', '$A', '$b'], duplicateCount: 2 });
  });

  it('returns nothing for blank text', () => {
    expect(parseBulkImport(' \n\n', variables)).toEqual({
      names: [],
      duplicateCount: 0,
    });
  });
});

describe('filterVariablesByName', () => {
  const { variables } = parseVariableCatalog(VALID_YAML);

  it('matches part of the name, ignoring case', () => {
    expect(filterVariablesByName(variables, ' par_vol ')).toEqual([
      variables[0],
    ]);
    expect(filterVariablesByName(variables, 'none')).toEqual([]);
  });

  it('returns everything for an empty query', () => {
    expect(filterVariablesByName(variables, ' ')).toEqual(variables);
  });
});
