import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { EMPTY_VALUE, formatCop, formatDate } from '@/lib/format';
import type { Credit } from '../types/credits.types';

interface HeaderFieldProps {
  label: string;
  value: string;
}

const HeaderField = ({ label, value }: HeaderFieldProps): React.JSX.Element => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-medium tabular-nums">{value}</dd>
  </div>
);

interface CreditDetailHeaderProps {
  credit: Credit;
}

/** Encabezado del detalle: la deuda total domina; el resto en grilla dt/dd. */
export const CreditDetailHeader = ({
  credit,
}: CreditDetailHeaderProps): React.JSX.Element => (
  <Card>
    <CardHeader>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Operación
          </p>
          <h1 className="text-2xl font-semibold tabular-nums tracking-tight">
            {credit.operation}
          </h1>
        </div>
        {credit.assignment ? (
          <Badge variant="outline">{credit.assignment.advisor}</Badge>
        ) : (
          <Badge variant="secondary">Sin asignar</Badge>
        )}
      </div>
    </CardHeader>
    <CardContent>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Deuda total
        </p>
        <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight">
          {formatCop(credit.balance?.total)}
        </p>
      </div>
      <Separator className="my-6" />
      <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <HeaderField label="Capital" value={formatCop(credit.balance?.capital)} />
        <HeaderField label="Vencimiento" value={formatDate(credit.dueDate)} />
        <HeaderField label="Sucursal" value={credit.branch ?? EMPTY_VALUE} />
        <HeaderField
          label="Dependencia"
          value={credit.dependency ?? EMPTY_VALUE}
        />
      </dl>
    </CardContent>
  </Card>
);
