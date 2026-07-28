import { useState } from 'react';
import { Search, UserCheck, X } from 'lucide-react';
import { useMe } from '@/modules/auth/hooks/useMe';
import type { UserType } from '@/modules/auth/types/auth.types';
import { DEFAULT_PAGE } from '@/core/config/constants';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// Reason: credits ya depende del módulo users para listar asesores;
// reutilizar su hook de debounce no añade acoplamiento nuevo.
import { useDebouncedValue } from '@/modules/users/hooks/useDebouncedValue';
import { useGetCredits } from '../hooks/useCredits';
import { useCreditSelection } from '../hooks/useCreditSelection';
import { AssignCreditsSheet } from '../components/AssignCreditsSheet';
import { CreditsTable } from '../components/CreditsTable';

const SEARCH_DEBOUNCE_MS = 350;

// Es UX: el backend revalida el rol en POST /assignments.
const ASSIGN_ALLOWED_ROLES: readonly UserType[] = [
  'SUPER',
  'ADMINISTRATOR',
  'COORDINATOR',
];

export const CreditsScreen = (): React.JSX.Element => {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [searchInput, setSearchInput] = useState('');
  const [isUnassignedOnly, setIsUnassignedOnly] = useState(false);
  const [isAssignSheetOpen, setIsAssignSheetOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
  const { data: currentUser } = useMe();
  const { data, isLoading, isError, isFetching } = useGetCredits({
    page,
    search: debouncedSearch || undefined,
    unassigned: isUnassignedOnly || undefined,
  });
  const {
    selectedOperations,
    reassignCount,
    toggleCredit,
    togglePage,
    clearSelection,
  } = useCreditSelection();

  const credits = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const selectedCount = selectedOperations.size;
  const canAssign = currentUser
    ? ASSIGN_ALLOWED_ROLES.includes(currentUser.userType)
    : false;
  const hasActiveFilters = Boolean(debouncedSearch) || isUnassignedOnly;

  const handleSearchChange = (value: string): void => {
    setSearchInput(value);
    setPage(DEFAULT_PAGE); // una búsqueda nueva siempre empieza en la página 1
  };

  const handleUnassignedToggle = (checked: boolean): void => {
    setIsUnassignedOnly(checked);
    setPage(DEFAULT_PAGE);
  };

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Créditos</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.total} créditos en cartera` : 'Cargando...'}
          </p>
        </div>
        {canAssign && selectedCount > 0 ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              <X className="size-4" />
              Limpiar selección
            </Button>
            <Button onClick={() => setIsAssignSheetOpen(true)}>
              <UserCheck className="size-4" />
              Asignar seleccionados ({selectedCount})
            </Button>
          </div>
        ) : null}
      </header>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative max-w-sm flex-1 basis-64">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Buscar por operación, titular o documento..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="credits-unassigned-only"
            checked={isUnassignedOnly}
            onCheckedChange={(checked) =>
              handleUnassignedToggle(checked === true)
            }
          />
          <Label
            htmlFor="credits-unassigned-only"
            className="text-sm font-normal"
          >
            Solo sin asignar
          </Label>
        </div>
      </div>

      <CreditsTable
        credits={credits}
        isLoading={isLoading}
        isError={isError}
        hasActiveFilters={hasActiveFilters}
        canSelect={canAssign}
        selectedOperations={selectedOperations}
        onToggleCredit={toggleCredit}
        onTogglePage={(shouldSelect) => togglePage(credits, shouldSelect)}
      />

      <footer className="flex items-center justify-end gap-2">
        <span className="text-sm text-muted-foreground">
          Página {data?.page ?? page} de {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || isFetching}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages || isFetching}
          onClick={() => setPage((current) => current + 1)}
        >
          Siguiente
        </Button>
      </footer>

      {/* Solo se monta con permiso de asignar: evita que un ADVISOR dispare GET /users. */}
      {canAssign ? (
        <AssignCreditsSheet
          open={isAssignSheetOpen}
          onOpenChange={setIsAssignSheetOpen}
          operations={Array.from(selectedOperations)}
          reassignCount={reassignCount}
          onAssigned={clearSelection}
        />
      ) : null}
    </section>
  );
};
