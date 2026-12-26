export function RequiredError({
  id,
  visible,
}: {
  id: string;
  visible: boolean;
}) {
  return (
    <p id={id} className="text-sm text-destructive empty:hidden">
      {visible && 'This field is required.'}
    </p>
  );
}
