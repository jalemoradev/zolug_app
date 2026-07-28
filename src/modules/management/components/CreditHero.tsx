import { Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EMPTY_VALUE, formatCop, formatDate } from '@/lib/format';
import type { ClientPhone } from '@/modules/clients/types/clients.types';
import type { ManagementQueueItem } from '../types/management.types';

interface CreditHeroProps {
  item: ManagementQueueItem;
  phones: ClientPhone[] | undefined;
  isLoadingPhones: boolean;
  isOwnQueue: boolean;
}

// Teléfono a marcar: principal en uso → primero en uso → primero registrado.
const pickDialPhone = (phones: ClientPhone[]): ClientPhone | null => {
  const primaryInUse = phones.find((phone) => phone.isPrimary && phone.inUse);
  if (primaryInUse) return primaryInUse;
  const firstInUse = phones.find((phone) => phone.inUse);
  if (firstInUse) return firstInUse;
  return phones[0] ?? null;
};

/**
 * Jerarquía brutal (§2.1 #3): el nombre del titular y la deuda total dominan
 * la pantalla; el teléfono principal va en tipografía gigante para leerse de
 * reojo mientras se marca.
 */
export const CreditHero = ({
  item,
  phones,
  isLoadingPhones,
  isOwnQueue,
}: CreditHeroProps): React.JSX.Element => {
  const dialPhone = phones ? pickDialPhone(phones) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
        <h1 className="text-3xl font-extrabold uppercase tracking-tight md:text-4xl">
          {item.holder.fullName}
        </h1>
        <p className="pt-2 text-sm font-medium tabular-nums text-muted-foreground">
          {item.holder.documentType} {item.holder.documentNumber}
        </p>
      </div>

      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-4xl font-bold tabular-nums tracking-tight md:text-5xl">
          {formatCop(item.balance?.total)}
        </span>
        <span className="text-sm text-muted-foreground">deuda total</span>
        <span className="text-sm tabular-nums text-muted-foreground">
          · {formatCop(item.balance?.capital)} capital · vence{' '}
          {formatDate(item.dueDate)}
        </span>
      </p>

      <p className="text-sm text-muted-foreground">
        Operación{' '}
        <span className="font-medium tabular-nums text-foreground">
          {item.operation}
        </span>
        {item.branch ? ` · ${item.branch}` : ''}
        {item.dependency ? ` · ${item.dependency}` : ''}
        {' · '}
        {isOwnQueue
          ? 'asignado a ti'
          : `asignado a ${item.assignment?.advisor ?? EMPTY_VALUE}`}
      </p>

      <div className="border-y py-4">
        {isLoadingPhones ? (
          <Skeleton className="h-14 w-72 motion-reduce:animate-none" />
        ) : dialPhone ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Phone aria-hidden="true" className="size-8 shrink-0" />
            <span className="text-4xl font-black tabular-nums tracking-tight md:text-6xl">
              {dialPhone.phoneNumber}
            </span>
            {dialPhone.isPrimary ? <Badge>Principal</Badge> : null}
            {!dialPhone.inUse ? (
              <Badge variant="secondary">Fuera de uso</Badge>
            ) : null}
          </div>
        ) : (
          <p className="text-lg font-medium text-muted-foreground">
            Sin teléfono registrado
          </p>
        )}
      </div>
    </div>
  );
};
