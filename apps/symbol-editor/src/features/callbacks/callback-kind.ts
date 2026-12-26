import {
  readArgument,
  summarizeArguments,
  type SymbolArgument,
} from '../symbols/symbol-argument';
import {
  createSymbolBase,
  toDescriptionScalar,
  type SymbolBase,
} from '../symbols/symbol-catalog';
import type { SymbolKind } from '../symbols/symbol-kind';
import { CallbackFields } from './callback-fields';

export interface CallbackArgument extends SymbolArgument {
  requiredDeclare: boolean;
}

export interface CallbackSymbol extends SymbolBase {
  allowMultipleDeclaration: boolean;
  arguments: CallbackArgument[];
}

export const callbackKind: SymbolKind<CallbackSymbol> = {
  title: 'Callbacks',
  noun: 'callback',
  namePlaceholder: 'callback_name',
  defaultFileName: 'callbacks.yaml',
  defaultFormatVersion: '1.1.0',
  codec: {
    read: (item) => ({
      id: item.string('Id'),
      name: item.string('Name'),
      builtIn: item.boolean('BuiltIn'),
      allowMultipleDeclaration: item.boolean('AllowMultipleDeclaration'),
      description: item.optionalString('Description'),
      builtIntoVersion: item.optionalString('BuiltIntoVersion', 'N/A'),
      arguments: item.list('Arguments', (argument) => ({
        ...readArgument(argument),
        requiredDeclare: argument.boolean('RequiredDeclare'),
      })),
    }),
    write: (callback) => ({
      Id: callback.id,
      Name: callback.name,
      BuiltIn: callback.builtIn,
      AllowMultipleDeclaration: callback.allowMultipleDeclaration,
      Description: toDescriptionScalar(callback.description),
      BuiltIntoVersion: callback.builtIntoVersion,
      Arguments: callback.arguments.map((argument) => ({
        Name: argument.name,
        DataType: argument.dataType,
        RequiredDeclare: argument.requiredDeclare,
        Description: toDescriptionScalar(argument.description),
      })),
    }),
  },
  create: () => createCallback(),
  createFromName: createCallback,
  extraColumns: [
    {
      header: 'Arguments',
      value: (callback) => summarizeArguments(callback.arguments),
    },
    {
      header: 'AllowMultipleDeclaration',
      value: (callback) => (callback.allowMultipleDeclaration ? 'Yes' : 'No'),
    },
  ],
  ExtraFields: CallbackFields,
};

function createCallback(name = ''): CallbackSymbol {
  return {
    ...createSymbolBase(name),
    allowMultipleDeclaration: false,
    arguments: [],
  };
}
