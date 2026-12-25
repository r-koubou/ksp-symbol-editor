import { findTypesIgnoredByCompiler, splitDataTypes } from './data-type';

/** KSPCompiler が解釈できないデータ型が含まれるときの警告 */
export function CompilerTypeWarning({ value }: { value: string }) {
  const ignored = findTypesIgnoredByCompiler(value);
  if (ignored.length === 0) return null;

  const types = ignored.join(', ');
  // 解釈できる型が 1 つもないと、KSPCompiler はファイル全体の読み込みに失敗する
  const failsToLoad = ignored.length === splitDataTypes(value).length;

  return (
    <p role="status" className="text-sm text-amber-700">
      {failsToLoad
        ? `KSPCompiler cannot load a file that uses only ${types} here`
        : `KSPCompiler ignores ${types} here`}
    </p>
  );
}
