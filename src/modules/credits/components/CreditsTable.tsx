import { useNavigate } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ROUTES } from '@/core/routes/paths';
import { formatCop, formatDate } from '@/lib/format';
import type { Credit } from '../types/credits.types';

const SKELETON_ROW_COUNT = 8;

interface CreditsTableProps {
  credits: Credit[];
  isLoading: boolean;
  isError: boolean;
  /** true cuando hay búsqueda o filtro activos: cambia el mensaje de vacío. */
  hasActiveFilters: boolean;
  /** Los roles sin permiso de asignación ven la tabla sin checkboxes. */
  canSelect: boolean;
  selectedOperations: ReadonlySet<string>;
  onToggleCredit: (credit: Credit) => void;
  onTogglePage: (shouldSelect: boolean) => void;
}

export const CreditsTable = ({
  credits,
  isLoading,
  isError,
  hasActiveFilters,
  canSelect,
  selectedOperations,
  onToggleCredit,
  onTogglePage,
}: CreditsTableProps): React.JSX.Element => {
  const navigate = useNavigate();
  const columnCount = canSelect ? 7 : 6;
  const selectedOnPageCount = credits.filter((credit) =>
    selectedOperations.has(credit.operation)
  ).length;

  const isPageFullySelected =
    credits.length > 0 && selectedOnPageCount === credits.length;
  const headerCheckboxState: boolean | 'indeterminate' = isPageFullySelected
    ? true
    : selectedOnPageCount > 0
      ? 'indeterminate'
      : false;

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {canSelect ? (
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Seleccionar todos los créditos de la página"
                  checked={headerCheckboxState}
                  disabled={credits.length === 0}
                  onCheckedChange={(checked) =>
                    onTogglePage(checked === true)
                  }
                />
              </TableHead>
            ) : null}
            <TableHead>Operación</TableHead>
            <TableHead>Titular</TableHead>
            <TableHead className="text-right">Deuda total</TableHead>
            <TableHead className="text-right">Capital</TableHead>
            <TableHead>Vencimiento</TableHead>
            <TableHead>Asesor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading &&
            Array.from({ length: SKELETON_ROW_COUNT }, (_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {canSelect ? (
                  <TableCell>
                    <Skeleton className="size-4 motion-reduce:animate-none" />
                  </TableCell>
                ) : null}
                <TableCell>
                  <Skeleton className="h-4 w-24 motion-reduce:animate-none" />
                </TableCell>
                <TableCell>
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-40 motion-reduce:animate-none" />
                    <Skeleton className="h-3 w-24 motion-reduce:animate-none" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="ml-auto h-4 w-24 motion-reduce:animate-none" />
                </TableCell>
                <TableCell>
                  <Skeleton className="ml-auto h-4 w-24 motion-reduce:animate-none" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20 motion-reduce:animate-none" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-24 motion-reduce:animate-none" />
                </TableCell>
              </TableRow>
            ))}

          {isError && !isLoading && (
            <TableRow>
              <TableCell
                colSpan={columnCount}
                className="h-24 text-center text-destructive"
              >
                No se pudieron cargar los créditos.
              </TableCell>
            </TableRow>
          )}

          {!isLoading && !isError && credits.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={columnCount}
                className="h-24 text-center text-muted-foreground"
              >
                {hasActiveFilters
                  ? 'Ningún crédito coincide con la búsqueda o el filtro.'
                  : 'No hay créditos registrados.'}
              </TableCell>
            </TableRow>
          )}

          {!isLoading &&
            credits.map((credit) => {
              const isSelected = selectedOperations.has(credit.operation);

              return (
                <TableRow
                  key={credit.operation}
                  data-state={isSelected ? 'selected' : undefined}
                  tabIndex={0}
                  aria-label={`Ver detalle del crédito ${credit.operation}`}
                  className="cursor-pointer hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  onClick={() =>
                    navigate(ROUTES.CREDIT_DETAIL(credit.operation))
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      navigate(ROUTES.CREDIT_DETAIL(credit.operation));
                    }
                  }}
                >
                  {canSelect ? (
                    <TableCell
                      // El checkbox selecciona sin navegar al detalle.
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      <Checkbox
                        aria-label={`Seleccionar crédito ${credit.operation}`}
                        checked={isSelected}
                        onCheckedChange={() => onToggleCredit(credit)}
                      />
                    </TableCell>
                  ) : null}
                  <TableCell className="font-medium tabular-nums">
                    {credit.operation}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{credit.holder.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {credit.holder.documentType}{' '}
                      {credit.holder.documentNumber}
                    </p>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCop(credit.balance?.total)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {formatCop(credit.balance?.capital)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatDate(credit.dueDate)}
                  </TableCell>
                  <TableCell>
                    {credit.assignment ? (
                      <Badge variant="outline">
                        {credit.assignment.advisor}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Sin asignar</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
      </Table>
    </div>
  );
};
