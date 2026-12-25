import { describe, expect, it } from 'vitest';
import { parseCatalog, serializeCatalog } from '../symbols/symbol-catalog';
import { uiTypeKind } from './ui-type-kind';

const YAML = `FormatVersion: 1.1.0
Data:
  - Id: 11111111-1111-1111-1111-111111111111
    Name: ui_slider
    BuiltIn: true
    VariableType: I
    Description: |-
      A slider.
    BuiltIntoVersion: N/A
    RequireInitializer: true
    InitializerArguments:
      - Name: min
        DataType: I
        Description: |-
          Minimum value
      - Name: max
        DataType: I
        Description: ""
  - Id: 22222222-2222-2222-2222-222222222222
    Name: ui_xy
    BuiltIn: true
    VariableType: R[]
    Description: ""
    BuiltIntoVersion: N/A
    RequireInitializer: false
    InitializerArguments: []
`;

describe('uiTypeKind', () => {
  it('reads the fields specific to UI types', () => {
    const { symbols } = parseCatalog(YAML, uiTypeKind.codec);
    expect(symbols[0]).toMatchObject({
      variableType: 'I',
      requireInitializer: true,
      initializerArguments: [
        { name: 'min', dataType: 'I', description: 'Minimum value' },
        { name: 'max', dataType: 'I', description: '' },
      ],
    });
    expect(symbols[1]).toMatchObject({
      variableType: 'R[]',
      requireInitializer: false,
      initializerArguments: [],
    });
  });

  it('writes the layout used by the existing data files', () => {
    const catalog = parseCatalog(YAML, uiTypeKind.codec);
    expect(serializeCatalog(catalog, uiTypeKind.codec)).toBe(YAML);
  });
});
