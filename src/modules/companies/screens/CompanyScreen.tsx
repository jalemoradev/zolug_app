import { useState } from 'react';
import { Building2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetCompany } from '../hooks/useCompany';
import { CompanyFormSheet } from '../components/CompanyFormSheet';
import { CompanyProfileCard } from '../components/CompanyProfileCard';

const EmptyCompanyState = ({
  onConfigure,
}: {
  onConfigure: () => void;
}): React.JSX.Element => (
  <Card>
    <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Building2 className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">
          La empresa aún no está configurada
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Registre los datos de la empresa para comenzar. Este perfil se
          configura una sola vez y aparece en toda la aplicación.
        </p>
      </div>
      <Button onClick={onConfigure}>
        <Building2 className="size-4" />
        Configurar empresa
      </Button>
    </CardContent>
  </Card>
);

export const CompanyScreen = (): React.JSX.Element => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { data: company, isLoading, isError } = useGetCompany();

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Empresa</h1>
          <p className="text-sm text-muted-foreground">
            Perfil de la empresa que opera el sistema
          </p>
        </div>
        {company ? (
          <Button variant="outline" onClick={() => setIsSheetOpen(true)}>
            <Pencil className="size-4" />
            Editar
          </Button>
        ) : null}
      </header>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : null}

      {isError && !isLoading ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-destructive">
            No se pudo cargar la información de la empresa.
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && company === null ? (
        <EmptyCompanyState onConfigure={() => setIsSheetOpen(true)} />
      ) : null}

      {!isLoading && !isError && company ? (
        <CompanyProfileCard company={company} />
      ) : null}

      <CompanyFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        company={company ?? null}
      />
    </section>
  );
};
