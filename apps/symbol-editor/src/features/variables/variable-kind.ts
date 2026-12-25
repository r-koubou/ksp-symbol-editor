import {
  createSymbolBase,
  toDescriptionScalar,
  type SymbolBase,
} from '../symbols/symbol-catalog';
import type { SymbolKind } from '../symbols/symbol-kind';

export type VariableSymbol = SymbolBase;

export const variableKind: SymbolKind<VariableSymbol> = {
  title: 'Variables',
  noun: 'variable',
  namePlaceholder: '$variable_name',
  defaultFileName: 'variables.yaml',
  defaultFormatVersion: '1.0.0',
  codec: {
    read: (item) => ({
      id: item.string('Id'),
      name: item.string('Name'),
      builtIn: item.boolean('BuiltIn'),
      description: item.optionalString('Description'),
      builtIntoVersion: item.string('BuiltIntoVersion'),
    }),
    write: (variable) => ({
      Id: variable.id,
      Name: variable.name,
      BuiltIn: variable.builtIn,
      Description: toDescriptionScalar(variable.description),
      BuiltIntoVersion: variable.builtIntoVersion,
    }),
  },
  create: () => createSymbolBase(),
  createFromName: (name) =>
    createSymbolBase(name, `Built-in Variable: ${name}`),
  extraColumns: [],
};
