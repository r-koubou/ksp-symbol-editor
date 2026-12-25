import { memo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { VariableSymbol } from './variable-catalog';

export const VariableTable = memo(function VariableTable({
  variables,
}: {
  variables: VariableSymbol[];
}) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>BuiltIn</TableHead>
            <TableHead>BuiltIntoVersion</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variables.map((variable, index) => (
            // Id の重複したファイルも表示できるよう index を併用する
            <TableRow key={`${variable.id}-${index}`}>
              <TableCell className="align-top font-mono">
                {variable.name}
              </TableCell>
              <TableCell className="align-top">
                {variable.builtIn ? 'Yes' : 'No'}
              </TableCell>
              <TableCell className="align-top">
                {variable.builtIntoVersion}
              </TableCell>
              <TableCell className="min-w-64 whitespace-pre-line text-muted-foreground">
                {variable.description}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
});
