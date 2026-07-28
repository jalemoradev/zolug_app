import { useState } from 'react';
import { Loader2, Search, UserPlus } from 'lucide-react';
import { useMe } from '@/modules/auth/hooks/useMe';
import { DEFAULT_PAGE } from '@/core/config/constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGetUsers } from '../hooks/useUsers';
import { CreateUserSheet } from '../components/CreateUserSheet';
import { ROLE_LABELS, USER_CREATION_MATRIX } from '../types/users.types';

const SEARCH_DEBOUNCE_MS = 350;
const TABLE_COLUMN_COUNT = 5;

export const UsersScreen = (): React.JSX.Element => {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [searchInput, setSearchInput] = useState('');
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
  const { data: currentUser } = useMe();
  const { data, isLoading, isError, isFetching } = useGetUsers({
    page,
    search: debouncedSearch || undefined,
  });

  const users = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const allowedRoles = currentUser
    ? USER_CREATION_MATRIX[currentUser.userType]
    : [];

  const handleSearchChange = (value: string): void => {
    setSearchInput(value);
    setPage(DEFAULT_PAGE); // una busqueda nueva siempre empieza en la pagina 1
  };

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Usuarios</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.total} usuarios registrados` : 'Cargando...'}
          </p>
        </div>
        {allowedRoles.length > 0 ? (
          <Button onClick={() => setIsCreateSheetOpen(true)}>
            <UserPlus className="size-4" />
            Crear usuario
          </Button>
        ) : null}
      </header>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="Buscar por usuario, nombre o correo..."
          className="pl-9"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre completo</TableHead>
              <TableHead>Usuario</TableHead>
              <TableHead>Correo</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell
                  colSpan={TABLE_COLUMN_COUNT}
                  className="h-24 text-center"
                >
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Cargando usuarios...
                  </span>
                </TableCell>
              </TableRow>
            )}

            {isError && !isLoading && (
              <TableRow>
                <TableCell
                  colSpan={TABLE_COLUMN_COUNT}
                  className="h-24 text-center text-destructive"
                >
                  No se pudieron cargar los usuarios.
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError && users.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={TABLE_COLUMN_COUNT}
                  className="h-24 text-center text-muted-foreground"
                >
                  {debouncedSearch
                    ? 'Ningún usuario coincide con la búsqueda.'
                    : 'No hay usuarios para mostrar.'}
                </TableCell>
              </TableRow>
            )}

            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.fullName}</TableCell>
                <TableCell>{user.username}</TableCell>
                <TableCell className="text-muted-foreground">
                  {user.email}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{ROLE_LABELS[user.userType]}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.active ? 'default' : 'secondary'}>
                    {user.active ? 'Activo' : 'Inactivo'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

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

      <CreateUserSheet
        open={isCreateSheetOpen}
        onOpenChange={setIsCreateSheetOpen}
        allowedRoles={allowedRoles}
      />
    </section>
  );
};
