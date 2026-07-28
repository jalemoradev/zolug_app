import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useAssignCredits } from '@/modules/assignments/hooks/useAssignments';
import { useGetUsers } from '@/modules/users/hooks/useUsers';

// Reason: los asesores de una cartera se cuentan en decenas; una sola página
// grande evita paginar un select.
const ADVISORS_PAGE_LIMIT = 100;

interface AssignCreditsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Operations de los créditos seleccionados en la tabla. */
  operations: string[];
  /** Cuántos de los seleccionados ya tenían asesor (serán reasignados). */
  reassignCount: number;
  /** Se invoca tras asignar con éxito: el padre limpia la selección. */
  onAssigned: () => void;
}

export const AssignCreditsSheet = ({
  open,
  onOpenChange,
  operations,
  reassignCount,
  onAssigned,
}: AssignCreditsSheetProps): React.JSX.Element => {
  const [selectedAdvisor, setSelectedAdvisor] = useState('');

  const {
    data: advisorsData,
    isLoading: isLoadingAdvisors,
    isError: isAdvisorsError,
  } = useGetUsers({ userType: 'ADVISOR', limit: ADVISORS_PAGE_LIMIT });
  const { mutate: assignCredits, isPending } = useAssignCredits();

  const activeAdvisors = (advisorsData?.items ?? []).filter(
    (advisor) => advisor.active
  );
  const selectedCount = operations.length;

  const handleAssign = (): void => {
    if (!selectedAdvisor || selectedCount === 0) return;

    // El toast de éxito/error y la invalidación de ['credits'] viven en el hook.
    assignCredits(
      { operations, advisor: selectedAdvisor },
      {
        onSuccess: () => {
          setSelectedAdvisor('');
          onAssigned();
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Asignar créditos</SheetTitle>
          <SheetDescription>
            Los créditos seleccionados pasarán a la cartera del asesor que
            elija.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          <div className="rounded-md border p-4">
            <p className="text-3xl font-semibold tabular-nums">
              {selectedCount}
            </p>
            <p className="text-sm text-muted-foreground">
              {selectedCount === 1
                ? 'crédito seleccionado'
                : 'créditos seleccionados'}
            </p>
          </div>

          {reassignCount > 0 ? (
            <div className="rounded-md border bg-muted p-3 text-sm">
              <p className="font-medium">Reasignación</p>
              <p className="text-muted-foreground">
                {reassignCount === 1
                  ? 'Uno de los créditos seleccionados ya tiene asesor: al confirmar, se reasignará al nuevo asesor.'
                  : `${reassignCount} de los créditos seleccionados ya tienen asesor: al confirmar, se reasignarán al nuevo asesor.`}
              </p>
            </div>
          ) : null}

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="assign-advisor-select">Asesor *</Label>
            <Select
              value={selectedAdvisor}
              onValueChange={setSelectedAdvisor}
              disabled={isLoadingAdvisors || activeAdvisors.length === 0}
            >
              <SelectTrigger id="assign-advisor-select" className="w-full">
                <SelectValue
                  placeholder={
                    isLoadingAdvisors
                      ? 'Cargando asesores...'
                      : 'Seleccione un asesor'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {activeAdvisors.map((advisor) => (
                  <SelectItem key={advisor.id} value={advisor.username}>
                    {advisor.fullName}{' '}
                    <span className="text-muted-foreground">
                      · {advisor.username}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isAdvisorsError ? (
              <p className="text-sm text-destructive">
                No se pudieron cargar los asesores.
              </p>
            ) : null}
            {!isLoadingAdvisors &&
            !isAdvisorsError &&
            activeAdvisors.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay asesores activos para asignar.
              </p>
            ) : null}
          </div>

          <Button
            className="w-full"
            disabled={!selectedAdvisor || selectedCount === 0 || isPending}
            onClick={handleAssign}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
            ) : null}
            {selectedCount === 1
              ? 'Asignar 1 crédito'
              : `Asignar ${selectedCount} créditos`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
