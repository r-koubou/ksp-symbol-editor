import { toDescriptionScalar, type ItemReader } from './symbol-catalog';

export interface SymbolArgument {
  name: string;
  dataType: string;
  description: string;
}

export function createArgument(): SymbolArgument {
  return { name: '', dataType: '', description: '' };
}

export function readArgument(item: ItemReader): SymbolArgument {
  return {
    name: item.string('Name'),
    dataType: item.string('DataType'),
    description: item.optionalString('Description'),
  };
}

export function writeArgument(argument: SymbolArgument) {
  return {
    Name: argument.name,
    DataType: argument.dataType,
    Description: toDescriptionScalar(argument.description),
  };
}

/** 一覧に表示する、1 行に 1 つずつの引数の概要 */
export function summarizeArguments(args: SymbolArgument[]): string {
  return args.map((a) => `${a.name}: ${a.dataType}`).join('\n');
}
