import notice from '../../../../../NOTICE.md?raw';

export default function LicensesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Third-party licenses</h1>
      <pre className="text-xs wrap-break-word whitespace-pre-wrap">
        {notice}
      </pre>
    </div>
  );
}
