import { describe, expect, it } from 'vitest';
import {
  CatalogFormatError,
  filterVariablesByName,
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
