import { describe, expect, it } from 'vitest';
import { parseCatalog, serializeCatalog } from '../symbols/symbol-catalog';
import { callbackKind } from './callback-kind';

const YAML = `FormatVersion: 1.1.0
Data:
  - Id: 11111111-1111-1111-1111-111111111111
    Name: ui_control
    BuiltIn: true
    AllowMultipleDeclaration: true
    Description: |-
      Executed when the user changes a control.
    BuiltIntoVersion: N/A
    Arguments:
      - Name: variable
        DataType: ui_*
        RequiredDeclare: true
        Description: ""
      - Name: extra
        DataType: I||S
        RequiredDeclare: false
        Description: |-
          optional one
  - Id: 22222222-2222-2222-2222-222222222222
    Name: init
    BuiltIn: true
    AllowMultipleDeclaration: false
    Description: ""
    BuiltIntoVersion: N/A
    Arguments: []
`;

describe('callbackKind', () => {
  it('reads the fields specific to callbacks', () => {
    const { symbols } = parseCatalog(YAML, callbackKind.codec);
    expect(symbols[0].allowMultipleDeclaration).toBe(true);
    expect(symbols[0].arguments.map((a) => a.requiredDeclare)).toEqual([
      true,
      false,
    ]);
    expect(symbols[1].allowMultipleDeclaration).toBe(false);
  });

  it('writes the layout used by the existing data files', () => {
    const catalog = parseCatalog(YAML, callbackKind.codec);
    expect(serializeCatalog(catalog, callbackKind.codec)).toBe(YAML);
  });

  it('uses N/A when the optional BuiltIntoVersion is missing', () => {
    const yaml = YAML.replaceAll('    BuiltIntoVersion: N/A\n', '');
    expect(parseCatalog(yaml, callbackKind.codec)).toEqual(
      parseCatalog(YAML, callbackKind.codec),
    );
  });
});
