import { cn } from 'cn';
import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { callbackKind } from '@/features/callbacks/callback-kind';
import { commandKind } from '@/features/commands/command-kind';
import type { SymbolBase } from '@/features/symbols/symbol-catalog';
import type { SymbolKind } from '@/features/symbols/symbol-kind';
import { SymbolsPage } from '@/features/symbols/symbols-page';
import { useSymbolFile } from '@/features/symbols/use-symbol-file';
import { uiTypeKind } from '@/features/ui-types/ui-type-kind';
import { variableKind } from '@/features/variables/variable-kind';

export function App() {
  // シンボルの種類ごとのページ
  const pages = [
    useSymbolPage('/variables', variableKind),
    useSymbolPage('/commands', commandKind),
    useSymbolPage('/callbacks', callbackKind),
    useSymbolPage('/ui-types', uiTypeKind),
  ];

  return (
    // サーバー側のルーティング設定なしで動作するよう HashRouter を使う
    <HashRouter>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
          <span className="font-semibold">KSP Symbol Editor</span>
          <nav className="flex flex-wrap gap-1">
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

function useSymbolPage<T extends SymbolBase>(
  path: string,
  kind: SymbolKind<T>,
) {
  const state = useSymbolFile<T>();
  return {
    path,
    label: kind.title,
    dirty: state.file?.dirty ?? false,
    // key で、ページの切り替え時に検索条件などを初期化する
    element: <SymbolsPage key={path} kind={kind} state={state} />,
  };
}
