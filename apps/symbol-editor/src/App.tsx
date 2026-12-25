import { cn } from 'cn';
import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import {
  commandKind,
  type CommandSymbol,
} from '@/features/commands/command-kind';
import { SymbolsPage } from '@/features/symbols/symbols-page';
import { useSymbolFile } from '@/features/symbols/use-symbol-file';
import {
  variableKind,
  type VariableSymbol,
} from '@/features/variables/variable-kind';

export function App() {
  const variables = useSymbolFile<VariableSymbol>();
  const commands = useSymbolFile<CommandSymbol>();

  // シンボルの種類ごとのページ。key で、切り替え時に検索条件などを初期化する
  const pages = [
    {
      path: '/variables',
      label: variableKind.title,
      dirty: variables.file?.dirty,
      element: (
        <SymbolsPage key="variables" kind={variableKind} state={variables} />
      ),
    },
    {
      path: '/commands',
      label: commandKind.title,
      dirty: commands.file?.dirty,
      element: (
        <SymbolsPage key="commands" kind={commandKind} state={commands} />
      ),
    },
  ];

  return (
    // サーバー側のルーティング設定なしで動作するよう HashRouter を使う
    <HashRouter>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
          <span className="font-semibold">KSP Symbol Editor</span>
          <nav className="flex gap-1">
            {pages.map(({ path, label, dirty }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-1.5 text-sm hover:bg-accent',
                    isActive && 'bg-accent font-medium',
                  )
                }
              >
                {label}
                {dirty && <span title="Unsaved changes"> *</span>}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          {pages.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route path="*" element={<Navigate to="/variables" replace />} />
        </Routes>
      </main>
      {/* ダイアログの右下にあるボタンを隠さない位置に表示する */}
      <Toaster richColors position="bottom-left" />
    </HashRouter>
  );
}
