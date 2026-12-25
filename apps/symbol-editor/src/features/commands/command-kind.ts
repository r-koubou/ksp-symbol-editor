import {
  createSymbolBase,
  toDescriptionScalar,
  type SymbolBase,
} from '../symbols/symbol-catalog';
import { normalizeDataTypes } from '../symbols/data-type';
import {
  readArgument,
  summarizeArguments,
  writeArgument,
  type SymbolArgument,
} from '../symbols/symbol-argument';
import type { SymbolKind } from '../symbols/symbol-kind';
import { CommandFields } from './command-fields';

export interface CommandSymbol extends SymbolBase {
  returnType: string;
  arguments: SymbolArgument[];
}

export const commandKind: SymbolKind<CommandSymbol> = {
  title: 'Commands',
  noun: 'command',
  namePlaceholder: 'command_name',
  defaultFileName: 'commands.yaml',
  defaultFormatVersion: '1.0.0',
  codec: {
    read: (item) => ({
      id: item.string('Id'),
      name: item.string('Name'),
      builtIn: item.boolean('BuiltIn'),
      description: item.optionalString('Description'),
      builtIntoVersion: item.string('BuiltIntoVersion'),
      returnType: item.string('ReturnType'),
      arguments: item.list('Arguments', readArgument),
    }),
    write: (command) => ({
      Id: command.id,
      Name: command.name,
      BuiltIn: command.builtIn,
      Description: toDescriptionScalar(command.description),
      BuiltIntoVersion: command.builtIntoVersion,
      ReturnType: command.returnType,
      Arguments: command.arguments.map(writeArgument),
    }),
  },
  create: () => createCommand(),
  createFromName: createCommand,
  extraColumns: [
    { header: 'ReturnType', value: (command) => command.returnType },
    {
      header: 'Arguments',
      value: (command) => summarizeArguments(command.arguments),
    },
  ],
  ExtraFields: CommandFields,
  finalizeExtra: (command) => {
    const returnType = normalizeDataTypes(command.returnType);
    return returnType === '' ? null : { ...command, returnType };
  },
};

function createCommand(name = ''): CommandSymbol {
  return { ...createSymbolBase(name), returnType: 'V', arguments: [] };
}
