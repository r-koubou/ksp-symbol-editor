import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { VariablesPage } from '@/features/variables/variables-page';
import { cn } from 'cn';

/** シンボルの種類ごとのページ。種類を増やすときはここに追加する。 */
const PAGES = [
  { path: '/variables', label: 'Variables', element: <VariablesPage /> },
];

export function App() {
  return (
    // サーバー側のルーティング設定なしで動作するよう HashRouter を使う
    <HashRouter>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
          <span className="font-semibold">KSP Symbol Editor</span>
          <nav className="flex gap-1">
            {PAGES.map(({ path, label }) => (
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
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          {PAGES.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route path="*" element={<Navigate to="/variables" replace />} />
        </Routes>
      </main>
      <Toaster richColors />
    </HashRouter>
  );
}
