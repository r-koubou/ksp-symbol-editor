import { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CompilerTypeWarning } from './compiler-type-warning';
import {
  DATA_TYPES,
  findUnknownDataTypes,
  splitDataTypes,
  toggleDataType,
} from './data-type';
import { RequiredError } from './required-error';

interface DataTypeFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  showErrors: boolean;
  /** KSPCompiler が解釈できない型を警告する */
  warnCompilerTypes?: boolean;
}

/** データ型の入力欄。直接入力とチェックボックスのどちらでも指定できる */
export function DataTypeField({
  label,
  value,
  onChange,
  showErrors,
  warnCompilerTypes = false,
}: DataTypeFieldProps) {
  const id = useId();
  const selected = splitDataTypes(value);
  const unknown = findUnknownDataTypes(value);
  const missing = showErrors && selected.length === 0;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        className="font-mono"
        placeholder="I||S[]"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={missing}
        aria-describedby={`${id}-error`}
      />
      <RequiredError id={`${id}-error`} visible={missing} />
      {unknown.length > 0 && (
        <p role="status" className="text-sm text-amber-700">
          Not a known data type: {unknown.join(', ')}
        </p>
      )}
      {warnCompilerTypes && <CompilerTypeWarning value={value} />}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-md border p-3 sm:grid-cols-3">
        {DATA_TYPES.map((type) => (
          <div key={type.value} className="flex items-center gap-2">
            <Checkbox
              id={`${id}-${type.value}`}
              checked={selected.includes(type.value)}
              onCheckedChange={() =>
                onChange(toggleDataType(value, type.value))
              }
            />
            <Label htmlFor={`${id}-${type.value}`} className="font-normal">
              {type.label}
              <span className="font-mono text-muted-foreground">
                {type.value}
              </span>
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}
