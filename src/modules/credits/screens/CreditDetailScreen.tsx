import { Link, useParams } from 'react-router';
import type { AxiosError } from 'axios';
import { ArrowLeft, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/core/routes/paths';
import { ClientSummaryCards } from '@/modules/clients/components/summary/ClientSummaryCards';
import { CreditDetailHeader } from '../components/CreditDetailHeader';
import { useGetCredit, useGetCreditClient } from '../hooks/useCredits';

const isNotFoundError = (error: unknown): boolean =>
  (error as AxiosError | null)?.response?.status === 404;

const DetailSkeleton = (): React.JSX.Element => (
  <div className="space-y-4">
    <Skeleton className="h-56 w-full motion-reduce:animate-none" />
    <Skeleton className="h-40 w-full motion-reduce:animate-none" />
    <Skeleton className="h-40 w-full motion-reduce:animate-none" />
  </div>
);

interface DetailMessageProps {
  title: string;
  description: string;
  isDestructive?: boolean;
}

const DetailMessage = ({
  title,
  description,
  isDestructive = false,
}: DetailMessageProps): React.JSX.Element => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed px-6 py-24 text-center">
    <SearchX
      aria-hidden="true"
      className={
        isDestructive ? 'size-8 text-destructive' : 'size-8 text-muted-foreground'
      }
    />
    <p className="text-sm font-medium">{title}</p>
    <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
    <Button asChild variant="outline" size="sm" className="mt-2">
      <Link to={ROUTES.CREDITS}>
        <ArrowLeft className="size-4" />
        Volver a créditos
      </Link>
    </Button>
  </div>
);

export const CreditDetailScreen = (): React.JSX.Element => {
  const { operation = '' } = useParams();
  const creditQuery = useGetCredit(operation);
  const clientQuery = useGetCreditClient(operation);

  const isLoading = creditQuery.isLoading || clientQuery.isLoading;
  const notFound =
    isNotFoundError(creditQuery.error) || isNotFoundError(clientQuery.error);
  const hasError = creditQuery.isError || clientQuery.isError;

  return (
    <section className="space-y-4">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to={ROUTES.CREDITS}>
          <ArrowLeft className="size-4" />
          Créditos
        </Link>
      </Button>

      {isLoading ? <DetailSkeleton /> : null}

      {!isLoading && notFound ? (
        <DetailMessage
          title="Crédito no encontrado"
          description={`No existe un crédito con la operación ${operation} o no tienes acceso a él.`}
        />
      ) : null}

      {!isLoading && !notFound && hasError ? (
        <DetailMessage
          isDestructive
          title="No se pudo cargar el detalle del crédito"
          description="Ocurrió un error al consultar el crédito. Intenta de nuevo en unos segundos."
        />
      ) : null}

      {!isLoading && !hasError && creditQuery.data && clientQuery.data ? (
        <>
          <CreditDetailHeader credit={creditQuery.data} />
          <div className="space-y-1 pt-2">
            <h2 className="text-lg font-semibold">Perfil del cliente</h2>
            <p className="text-sm text-muted-foreground">
              {clientQuery.data.fullName} · {clientQuery.data.documentType}{' '}
              {clientQuery.data.documentNumber}
            </p>
          </div>
          <ClientSummaryCards client={clientQuery.data} />
        </>
      ) : null}
    </section>
  );
};
