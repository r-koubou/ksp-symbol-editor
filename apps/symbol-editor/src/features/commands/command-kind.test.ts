import { describe, expect, it } from 'vitest';
import {
  CatalogFormatError,
  parseCatalog,
  serializeCatalog,
} from '../symbols/symbol-catalog';
import { commandKind } from './command-kind';

const VALID_YAML = `FormatVersion: 1.0.0
Data:
  - Id: 11111111-1111-1111-1111-111111111111
    Name: play_note
    BuiltIn: true
    Description: |-
      Generates a note.

      Returns the event ID.
    BuiltIntoVersion: N/A
    ReturnType: I
    Arguments:
      - Name: note-number
        DataType: I
        Description: |-
          0 to 127

          second paragraph
      - Name: y
        DataType: I||R||S[]
        Description: ""
  - Id: 22222222-2222-2222-2222-222222222222
    Name: ignore_midi
    BuiltIn: true
    Description: ""
    BuiltIntoVersion: N/A
    ReturnType: V
    Arguments: []
`;
// YAML 1.1 で真偽値になる y は、保存時にクォートする
const SAVED_YAML = VALID_YAML.replace('Name: y\n', "Name: 'y'\n");

describe('commandKind', () => {
  it('reads the return type and nested arguments', () => {
    const { symbols } = parseCatalog(VALID_YAML, commandKind.codec);
    expect(symbols[0]).toMatchObject({
      name: 'play_note',
      returnType: 'I',
      arguments: [
        {
          name: 'note-number',
          dataType: 'I',
          description: '0 to 127\n\nsecond paragraph',
        },
        { name: 'y', dataType: 'I||R||S[]', description: '' },
      ],
    });
    expect(symbols[1].arguments).toEqual([]);
  });

  it('writes the layout used by the existing data files', () => {
    const catalog = parseCatalog(VALID_YAML, commandKind.codec);
    expect(serializeCatalog(catalog, commandKind.codec)).toBe(SAVED_YAML);
  });

  it.each(['*', 'ui_*', '*||I[]'])('preserves the data type %j', (dataType) => {
    const command = {
      ...commandKind.createFromName('test'),
      returnType: dataType,
      arguments: [{ name: 'a', dataType, description: '' }],
    };
    const catalog = { formatVersion: '1.0.0', symbols: [command] };
    const yaml = serializeCatalog(catalog, commandKind.codec);
    expect(parseCatalog(yaml, commandKind.codec)).toEqual(catalog);
  });

  it('reports the location of a problem inside an argument', () => {
    const yaml = VALID_YAML.replace('DataType: I\n', 'Type: I\n').replace(
      'Arguments: []',
      'Arguments: none',
    );
    let issues: string[] = [];
    try {
      parseCatalog(yaml, commandKind.codec);
    } catch (error) {
      if (error instanceof CatalogFormatError) issues = error.issues;
    }
    expect(issues).toEqual([
      'Data[0].Arguments[0]: "DataType" is required.',
      'Data[0].Arguments[0]: unknown property "Type".',
      'Data[1]: "Arguments" must be a list.',
    ]);
  });
});
