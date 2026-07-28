import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Plus,
  Search,
} from 'lucide-react';
import { useDownloadClientTemplate, useGetClients } from '../hooks/useClients';
import { useDebouncedValue } from '@/modules/users/hooks/useDebouncedValue';
import { useMe } from '@/modules/auth/hooks/useMe';
import type { UserType } from '@/modules/auth/types/auth.types';
import { DEFAULT_PAGE } from '@/core/config/constants';
import { ROUTES } from '@/core/routes/paths';
import { ScreenHeader } from '@/components/shared/ScreenHeader';
import { MenuSelect } from '@/components/shared/MenuSelect';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Roles que pueden crear clientes. El backend autoriza por su cuenta:
// ocultar el botón es solo UX.
const CLIENT_CREATOR_ROLES: readonly UserType[] = [
  'SUPER',
  'ADMINISTRATOR',
  'COORDINATOR',
];

// Campo de búsqueda del dropdown (mockup clients.html). Por ahora el backend
// recibe un único `search`; el campo elegido queda listo para cuando exponga
// un parámetro por columna.
const SEARCH_FIELDS = [
  { value: 'name', label: 'Nombre' },
  { value: 'dn', label: 'Cédula' },
  { value: 'phone', label: 'Teléfono' },
] as const;
type SearchField = (typeof SEARCH_FIELDS)[number]['value'];

const ROWS_PER_PAGE_OPTIONS = [
  { value: '8', label: '8' },
  { value: '25', label: '25' },
  { value: '50', label: '50' },
] as const;

const SEARCH_DEBOUNCE_MS = 300;
const SKELETON_ROWS = 8;

// Números de página con elipsis: siempre 1 y última; ventana actual ±1.
const buildPageItems = (current: number, totalPages: number): (number | '…')[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages = new Set<number>([1, totalPages, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  const items: (number | '…')[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) items.push('…');
    items.push(page);
  });
  return items;
};

export const ClientsScreen = (): React.JSX.Element => {
  const navigate = useNavigate();
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState<string>('8');
  const [searchField, setSearchField] = useState<SearchField>('name');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);

  // Al cambiar la búsqueda o las filas por página se vuelve a la página 1.
  useEffect(() => {
    setPage(DEFAULT_PAGE);
  }, [debouncedQuery, rowsPerPage]);

  const { data, isLoading, isError, isFetching } = useGetClients({
    page,
    limit: Number(rowsPerPage),
    search: debouncedQuery.trim() || undefined,
  });
  const { data: currentUser } = useMe();
  const downloadTemplate = useDownloadClientTemplate();

  const canCreateClients =
    currentUser !== undefined &&
    CLIENT_CREATOR_ROLES.includes(currentUser.userType);
  // Carga masiva: solo el coordinador (el backend restringe /clients/template).
  const canDownloadTemplate = currentUser?.userType === 'COORDINATOR';

  const clients = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const rangeStart = total === 0 ? 0 : (page - 1) * Number(rowsPerPage) + 1;
  const rangeEnd = Math.min(page * Number(rowsPerPage), total);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ScreenHeader
        title="Clientes"
        description={data ? `${total} clientes` : 'Cargando…'}
        actions={
          <>
            {/* Buscador compuesto: dropdown de campo (132px) + input con lupa */}
            <div className="flex h-10 items-center rounded-[10px] border bg-surface transition-colors focus-within:border-brand max-md:flex-1">
              <MenuSelect
                options={SEARCH_FIELDS}
                value={searchField}
                onChange={setSearchField}
                ariaLabel="Buscar por"
                buttonClassName="h-10 w-[132px] justify-between rounded-l-[9px] border-r px-3 text-label font-medium normal-case tracking-normal hover:bg-surface"
                menuClassName="min-w-[180px]"
              />
              <Search className="ml-3 size-4 flex-none text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar cliente…"
                aria-label="Texto de búsqueda"
                className="h-full min-w-[220px] bg-transparent px-3.5 pl-2 text-body text-foreground outline-none placeholder:text-muted-foreground max-md:min-w-0 max-md:flex-1"
              />
            </div>

            {canDownloadTemplate && (
              <Button
                variant="outline"
                onClick={() => downloadTemplate.mutate()}
                disabled={downloadTemplate.isPending}
                className="h-10 rounded-[9px] bg-elevated"
              >
                {downloadTemplate.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Download className="size-4" />
                )}
                Plantilla
              </Button>
            )}
            {canCreateClients && (
              <Button
                onClick={() => navigate(ROUTES.CLIENT_CREATE)}
                className="h-10 rounded-[9px]"
              >
                <Plus className="size-4" />
                Crear cliente
              </Button>
            )}
          </>
        }
      />

      {/* Contenedor de la lista — llena el alto; la tabla scrollea adentro */}
      <div className="flex min-h-0 flex-1 px-8 pb-6 pt-5 max-sm:px-4 max-sm:pb-4 max-sm:pt-3">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px] border bg-surface">
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {[
                    'Tipo de documento',
                    'Número de documento',
                    'Nombre',
                    'Teléfono principal',
                  ].map((header) => (
                    <th
                      key={header}
                      className="sticky top-0 z-[1] whitespace-nowrap border-b border-hair bg-surface px-4 py-3 text-left text-label uppercase text-muted-foreground"
                    >
                      {header}
                    </th>
                  ))}
                  <th
                    aria-hidden
                    className="sticky top-0 z-[1] w-[1%] border-b border-hair bg-surface"
                  />
                </tr>
              </thead>
              <tbody>
                {isLoading &&
                  Array.from({ length: SKELETON_ROWS }, (_, index) => (
                    <tr key={index}>
                      {[64, 120, 200, 110, 18].map((width, cellIndex) => (
                        <td
                          key={cellIndex}
                          className="border-b border-hair px-4 py-[14px]"
                        >
                          <span
                            className="block h-3 animate-pulse rounded-md bg-accent"
                            style={{ maxWidth: width }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}

                {isError && !isLoading && (
                  <tr>
                    <td colSpan={5} className="px-4 py-14 text-center">
                      <span className="text-body text-destructive">
                        No se pudieron cargar los clientes.
                      </span>
                    </td>
                  </tr>
                )}

                {!isLoading && !isError && clients.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-14 text-center">
                      <b className="block text-body font-semibold text-foreground">
                        Sin resultados
                      </b>
                      <span className="text-body text-muted-foreground">
                        Ningún cliente coincide con la búsqueda.
                      </span>
                    </td>
                  </tr>
                )}

                {clients.map((client) => (
                  <tr
                    key={client.id}
                    tabIndex={0}
                    aria-label={`Abrir ${client.fullName}`}
                    onClick={() => navigate(ROUTES.CLIENT_DETAIL(client.id))}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        navigate(ROUTES.CLIENT_DETAIL(client.id));
                      }
                    }}
                    className="group cursor-pointer transition-colors last:[&>td]:border-b-0 hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                  >
                    <td className="border-b border-hair px-4 py-[14px]">
                      <span className="inline-flex h-[22px] items-center rounded-md bg-accent px-[9px] text-label normal-case tracking-normal group-hover:bg-elevated">
                        {client.documentType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap border-b border-hair px-4 py-[14px] text-body tabular-nums">
                      {client.documentNumber}
                    </td>
                    <td className="border-b border-hair px-4 py-[14px] text-body font-semibold">
                      {client.fullName}
                    </td>
                    <td className="whitespace-nowrap border-b border-hair px-4 py-[14px] text-body tabular-nums">
                      {client.primaryPhone ?? '—'}
                    </td>
                    <td className="w-[1%] border-b border-hair px-4 py-[14px] text-right text-muted-foreground group-hover:text-foreground">
                      <ChevronRight className="size-[18px]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginador — fijo al fondo del contenedor */}
          <footer className="flex flex-none flex-wrap items-center justify-between gap-4 border-t border-hair px-5 py-3 text-label font-normal normal-case tracking-normal text-muted-foreground tabular-nums">
            <div className="flex items-center gap-5">
              <span>
                Mostrando {rangeStart}–{rangeEnd} de {total}
              </span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                Filas
                <MenuSelect
                  options={ROWS_PER_PAGE_OPTIONS}
                  value={rowsPerPage}
                  onChange={setRowsPerPage}
                  ariaLabel="Filas por página"
                  opensUp
                  buttonClassName="h-8 rounded-lg border bg-surface pl-3 pr-2 text-label normal-case tracking-normal tabular-nums hover:bg-elevated"
                  menuClassName="min-w-full"
                />
              </span>
            </div>

            <nav aria-label="Paginación" className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Anterior"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="grid h-[34px] min-w-[34px] place-items-center rounded-lg border bg-surface text-foreground transition-colors hover:bg-elevated disabled:opacity-40 disabled:hover:bg-surface"
              >
                <ChevronLeft className="size-4" />
              </button>
              {buildPageItems(page, totalPages).map((item, index) =>
                item === '…' ? (
                  <span key={`ellipsis-${index}`} className="min-w-[22px] text-center">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Página ${item}`}
                    aria-current={item === page ? 'page' : undefined}
                    disabled={isFetching && item !== page}
                    onClick={() => setPage(item)}
                    className={cn(
                      'h-[34px] min-w-[34px] rounded-lg border px-1.5 text-label font-medium normal-case tracking-normal text-foreground transition-colors tabular-nums',
                      item === page
                        ? 'cursor-default border-transparent bg-primary text-white'
                        : 'bg-surface hover:bg-elevated'
                    )}
                  >
                    {item}
                  </button>
                )
              )}
              <button
                type="button"
                aria-label="Siguiente"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="grid h-[34px] min-w-[34px] place-items-center rounded-lg border bg-surface text-foreground transition-colors hover:bg-elevated disabled:opacity-40 disabled:hover:bg-surface"
              >
                <ChevronRight className="size-4" />
              </button>
            </nav>
          </footer>
        </div>
      </div>
    </div>
  );
};
