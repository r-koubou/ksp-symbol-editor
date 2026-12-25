import {
  readArgument,
  summarizeArguments,
  writeArgument,
  type SymbolArgument,
} from '../symbols/symbol-argument';
import {
  createSymbolBase,
  toDescriptionScalar,
  type SymbolBase,
} from '../symbols/symbol-catalog';
import type { SymbolKind } from '../symbols/symbol-kind';
import { UiTypeFields } from './ui-type-fields';

export interface UiTypeSymbol extends SymbolBase {
  variableType: string;
  requireInitializer: boolean;
  initializerArguments: SymbolArgument[];
}

export const uiTypeKind: SymbolKind<UiTypeSymbol> = {
  title: 'UI types',
  noun: 'UI type',
  namePlaceholder: 'ui_type_name',
  defaultFileName: 'uitypes.yaml',
  defaultFormatVersion: '1.1.0',
  codec: {
    read: (item) => ({
      id: item.string('Id'),
      name: item.string('Name'),
      builtIn: item.boolean('BuiltIn'),
      variableType: item.string('VariableType'),
      description: item.optionalString('Description'),
      builtIntoVersion: item.optionalString('BuiltIntoVersion', 'N/A'),
      requireInitializer: item.boolean('RequireInitializer'),
      initializerArguments: item.list('InitializerArguments', readArgument),
    }),
    write: (uiType) => ({
      Id: uiType.id,
      Name: uiType.name,
      BuiltIn: uiType.builtIn,
      VariableType: uiType.variableType,
      Description: toDescriptionScalar(uiType.description),
      BuiltIntoVersion: uiType.builtIntoVersion,
      RequireInitializer: uiType.requireInitializer,
      InitializerArguments: uiType.initializerArguments.map(writeArgument),
    }),
  },
  create: () => createUiType(),
  createFromName: createUiType,
  extraColumns: [
    { header: 'VariableType', value: (uiType) => uiType.variableType },
    {
      header: 'RequireInitializer',
      value: (uiType) => (uiType.requireInitializer ? 'Yes' : 'No'),
    },
    {
      header: 'InitializerArguments',
      value: (uiType) => summarizeArguments(uiType.initializerArguments),
    },
  ],
  ExtraFields: UiTypeFields,
};

function createUiType(name = ''): UiTypeSymbol {
  return {
    ...createSymbolBase(name),
    variableType: 'I',
    requireInitializer: false,
    initializerArguments: [],
  };
}
