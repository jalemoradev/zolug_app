import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useGetUsers } from '@/modules/users/hooks/useUsers';

// Reason: los asesores se cuentan en decenas; una sola página grande evita
// paginar un select (mismo criterio del AssignCreditsSheet).
const ADVISORS_PAGE_LIMIT = 100;

interface AdvisorPickerProps {
  value: string;
  onValueChange: (advisor: string) => void;
}

/**
 * Selector de asesor para el modo consulta de COORDINATOR+ (D4): el backend
 * exige ?advisor= para roles superiores en GET /management/queue.
 */
export const AdvisorPicker = ({
  value,
  onValueChange,
}: AdvisorPickerProps): React.JSX.Element => {
  const {
    data: advisorsData,
    isLoading,
    isError,
  } = useGetUsers({ userType: 'ADVISOR', limit: ADVISORS_PAGE_LIMIT });

  const activeAdvisors = (advisorsData?.items ?? []).filter(
    (advisor) => advisor.active
  );

  return (
    <div className="max-w-sm space-y-2">
      <Label htmlFor="management-advisor-select">Asesor a consultar</Label>
      <Select
        value={value}
        onValueChange={onValueChange}
        disabled={isLoading || activeAdvisors.length === 0}
      >
        <SelectTrigger id="management-advisor-select" className="w-full">
          <SelectValue
            placeholder={
              isLoading ? 'Cargando asesores...' : 'Seleccione un asesor'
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
      {isError ? (
        <p className="text-sm text-destructive">
          No se pudieron cargar los asesores.
        </p>
      ) : null}
      {!isLoading && !isError && activeAdvisors.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay asesores activos para consultar.
        </p>
      ) : null}
    </div>
  );
};
