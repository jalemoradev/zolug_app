import { useEffect, useMemo, useState } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Search, UserPlus, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Sk } from "@/components/Sk";
import { PanelCliente } from "@/modules/clientes/components/PanelCliente";
import { cn } from "@/lib/utils";
import {
  CAMPOS,
  CLIENTES,
  FILAS_POR_PAGINA,
  OPCIONES_FILAS,
  filtrar,
  ventanaPaginas,
  type Campo,
  type Cliente,
} from "@/modules/clientes/data/clientes";

/** Ruta del detalle. Toda fila lleva aquí, igual que en el mockup. */
const RUTA_DETALLE = "/clientes/detalle";

/* Celda de la tabla. `data-label` alimenta el `::before` que aparece cuando la
   tabla se apila por debajo de 820px: sin él, los valores quedan sin nombre. */
const CELDA =
  "border-hair px-4 py-2.5 font-medium max-[820px]:grid max-[820px]:grid-cols-[44%_1fr] max-[820px]:items-center max-[820px]:gap-2.5 max-[820px]:border-0 max-[820px]:px-0 max-[820px]:py-[5px] max-[820px]:before:font-medium max-[820px]:before:text-muted-foreground max-[820px]:before:text-sm max-[820px]:before:content-[attr(data-label)]";

/** Encabezados de columna. Documento va en una sola: tipo + número juntos. */
const COLUMNAS = ["Documento", "Nombre", "Teléfono"];

export function Listado(): React.ReactElement {
  const navegar = useNavigate();

  /* Los clientes viven en estado para que el que se crea aparezca en la tabla.
     Se mutan en memoria: no hay backend. */
  const [clientes, setClientes] = useState<Cliente[]>(CLIENTES);
  const [campo, setCampo] = useState<Campo>("nombre");
  const [consulta, setConsulta] = useState("");
  const [porPagina, setPorPagina] = useState<number>(8);
  const [pagina, setPagina] = useState(1);

  /* El mockup pinta el esqueleto y resuelve a los 400 ms; con
     prefers-reduced-motion entra directo, sin parpadeo. */
  const [cargando, setCargando] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!cargando) return;
    const t = window.setTimeout(() => setCargando(false), 400);
    return () => window.clearTimeout(t);
  }, [cargando]);

  const filtrados = useMemo(
    () => filtrar(clientes, campo, consulta),
    [clientes, campo, consulta],
  );

  /** El cliente nuevo se pone primero y se limpia el filtro para que se vea. */
  function crear(cliente: Cliente): void {
    setClientes((prev) => [cliente, ...prev]);
    setConsulta("");
    setPagina(1);
  }

  const total = filtrados.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const actual = Math.min(pagina, paginas);
  const inicio = (actual - 1) * porPagina;
  const visibles = filtrados.slice(inicio, inicio + porPagina);

  const desde = total ? inicio + 1 : 0;
  const hasta = Math.min(inicio + porPagina, total);

  /** Buscar o cambiar de campo devuelve siempre a la página 1. */
  function buscar(valor: string): void {
    setConsulta(valor);
    setPagina(1);
  }

  function abrir(cliente: Cliente): void {
    navegar(RUTA_DETALLE, { state: { cliente } });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Cabecera de pantalla — 60px y 20px laterales, según base.html. */}
      <header className="sticky top-0 z-5 flex h-[60px] flex-none items-center justify-between gap-4 border-border border-b bg-background px-5 max-[760px]:h-auto max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:py-3">
        <div className="flex min-w-0 items-center gap-4">
          <Button
            aria-label="Volver"
            render={<Link to="/" />}
            size="icon"
            title="Volver"
            variant="outline"
          >
            <ArrowLeft />
          </Button>
          <Separator className="h-[34px] max-[760px]:hidden" orientation="vertical" />
          <div className="min-w-0">
            <h1 className="truncate font-semibold text-lg leading-[1.25] tracking-[var(--ls-snug)]">
              Clientes
            </h1>
            {/* La descripción dice QUÉ es esta pantalla, no cuántos registros
                tiene. El conteo vive en el paginador, que es su sitio. */}
            <p className="mt-px truncate text-muted-foreground text-sm leading-[1.25]">
              Lista de clientes registrados
            </p>
          </div>
        </div>

      <div className="flex min-w-0 shrink-0 items-center gap-2 max-[760px]:w-full">
        {/* Buscador: desplegable de campo + entrada de texto, unidos en un solo
            control. El desplegable decide POR CUÁL campo se busca. */}
        <div className="flex min-w-0 flex-1">
          <Select
            items={CAMPOS}
            onValueChange={(v: Campo | null) => {
              if (!v) return;
              setCampo(v);
              setPagina(1);
            }}
            value={campo}
          >
            <SelectTrigger
              aria-label="Buscar por"
              className="w-[132px] min-w-0 flex-none rounded-e-none font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {CAMPOS.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          {/* -ms-px solapa los bordes para que se lea como uno solo. */}
          <InputGroup className="-ms-px min-w-0 rounded-s-none">
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Texto de búsqueda"
              className="min-w-0 sm:w-[220px]"
              onChange={(e) => buscar(e.target.value)}
              placeholder="Buscar cliente…"
              type="search"
              value={consulta}
            />
          </InputGroup>
        </div>

        <PanelCliente
          disparador={
            <Button aria-label="Crear cliente" size="icon" title="Crear cliente" variant="outline">
              <UserPlus />
            </Button>
          }
          modo="crear"
          onGuardar={crear}
        />
        </div>
      </header>

      {/* El panel llena el alto disponible; la tabla desplaza por dentro y el
          paginador queda pegado al fondo. */}
      <div className="flex min-h-0 flex-1">
        {/* Sin padding alrededor no hay nada que redondear ni que encerrar: el
            panel es el área de contenido, así que va a ras y sin borde. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-card">
          <Table
            className="border-separate border-spacing-0"
            render={<div className="min-h-0 flex-1 overflow-y-auto" />}
          >
            <TableHeader className="max-[820px]:sr-only">
              <TableRow className="hover:bg-transparent">
                {COLUMNAS.map((h) => (
                  <TableHead
                    className="sticky top-0 z-1 h-auto border-hair border-b bg-card px-4 py-2.5 font-medium text-sm uppercase tracking-[var(--ls-label)]"
                    key={h}
                  >
                    {h}
                  </TableHead>
                ))}
                <TableHead
                  aria-hidden="true"
                  className="sticky top-0 z-1 h-auto w-px border-hair border-b bg-card"
                />
              </TableRow>
            </TableHeader>

            <TableBody>
              {cargando ? (
                <FilasEsqueleto filas={porPagina} />
              ) : total === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell className="border-0 p-0" colSpan={COLUMNAS.length + 1}>
                    {/* md:py-14 es obligatorio: la clase base de Empty trae
                        `md:py-20` y desde 768px pisaría el py-14. */}
                    <Empty className="py-14 md:py-14">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <Users />
                        </EmptyMedia>
                        <EmptyTitle>Sin resultados</EmptyTitle>
                        <EmptyDescription>
                          Ningún cliente coincide con la búsqueda.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                visibles.map((c) => (
                  <TableRow
                    aria-label={`Abrir ${c.nombre}`}
                    className="group cursor-pointer hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring max-[820px]:block max-[820px]:border-hair max-[820px]:border-b max-[820px]:px-1.5 max-[820px]:py-3"
                    key={`${c.dt}-${c.dn}`}
                    onClick={() => abrir(c)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") abrir(c);
                    }}
                    tabIndex={0}
                  >
                    {/* Documento: tipo y número en una sola columna. */}
                    <TableCell className={cn(CELDA, "border-b")} data-label="Documento">
                      <span className="flex items-center gap-2">
                        {/* justify-self-start: al apilarse, la celda es una
                            rejilla y sin esto la píldora se estira a todo el ancho.
                            sm:h-[22px] y sm:text-sm son obligatorios: la clase base
                            del Badge trae `sm:h-4.5` y `sm:text-xs`, y tailwind-merge
                            no las ve en conflicto — son variantes distintas. */}
                        <Badge
                          className="h-[22px] min-w-0 justify-self-start rounded-sm px-[9px] font-medium text-sm sm:h-[22px] sm:min-w-0 sm:text-sm"
                          variant="secondary"
                        >
                          {c.dt}
                        </Badge>
                        <span className="tabular-nums">{c.dn}</span>
                      </span>
                    </TableCell>
                    <TableCell className={cn(CELDA, "border-b")} data-label="Nombre">
                      {c.nombre}
                    </TableCell>
                    <TableCell
                      className={cn(CELDA, "border-b tabular-nums")}
                      data-label="Teléfono"
                    >
                      {c.telefono}
                    </TableCell>
                    <TableCell className="w-px border-hair border-b px-4 text-right text-muted-foreground group-hover:text-foreground max-[820px]:hidden">
                      <ChevronRight className="size-4.5" />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Paginador — fijo al fondo del panel. */}
          <div className="flex flex-none flex-wrap items-center justify-between gap-4 border-hair border-t px-5 py-3 font-medium text-muted-foreground text-sm tabular-nums">
            <div className="flex items-center gap-5">
              <span>
                Mostrando {desde}–{hasta} de {total}
              </span>

              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                Filas
                <Select
                  items={OPCIONES_FILAS}
                  onValueChange={(v: string | null) => {
                    if (!v) return;
                    setPorPagina(Number(v));
                    setPagina(1);
                  }}
                  value={String(porPagina)}
                >
                  <SelectTrigger
                    aria-label="Filas por página"
                    className="w-[72px] min-w-0 font-medium tabular-nums"
                    size="sm"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  {/* Abre hacia ARRIBA: el paginador vive al fondo de un panel
                      con overflow oculto y hacia abajo se recortaría. */}
                  <SelectPopup side="top">
                    {FILAS_POR_PAGINA.map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </span>
            </div>

            <Pagination className="mx-0 w-auto justify-end">
              <PaginationContent>
                <PaginationItem>
                  <PaginationLink
                    aria-disabled={actual <= 1}
                    aria-label="Anterior"
                    className={cn(actual <= 1 && "pointer-events-none opacity-40")}
                    onClick={() => setPagina(actual - 1)}
                  >
                    <ChevronLeft />
                  </PaginationLink>
                </PaginationItem>

                {ventanaPaginas(actual, paginas).map((p, i) =>
                  p === "…" ? (
                    // biome-ignore lint/suspicious/noArrayIndexKey: las elipsis no tienen identidad propia
                    <PaginationItem key={`ell-${i}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={p}>
                      <PaginationLink
                        aria-label={`Página ${p}`}
                        className={cn(
                          "tabular-nums",
                          // `dark:bg-primary` es obligatorio: la variante outline
                          // trae `dark:bg-input/32` y tailwind-merge no la ve en
                          // conflicto con `bg-primary` — son variantes distintas.
                          p === actual &&
                            "pointer-events-none border-primary bg-primary text-primary-foreground dark:bg-primary",
                        )}
                        isActive={p === actual}
                        onClick={() => setPagina(p)}
                      >
                        {p}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationLink
                    aria-disabled={actual >= paginas}
                    aria-label="Siguiente"
                    className={cn(actual >= paginas && "pointer-events-none opacity-40")}
                    onClick={() => setPagina(actual + 1)}
                  >
                    <ChevronRight />
                  </PaginationLink>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Esqueleto de carga: mismas filas, mismas columnas y anchos parecidos a los
 * del dato real, para que al llegar no salte nada.
 */
function FilasEsqueleto({ filas }: { filas: number }): React.ReactElement {
  return (
    <>
      {Array.from({ length: filas }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: filas idénticas y sin identidad
        <TableRow className="hover:bg-transparent" key={i}>
          {/* Documento: la píldora y el número, como en la fila real. */}
          <TableCell className="border-hair border-b px-4 py-2.5">
            <span className="flex items-center gap-2">
              <Sk className="h-[22px] w-[34px] rounded-sm" />
              <Sk className="h-3 w-[70px]" />
            </span>
          </TableCell>
          <TableCell className="border-hair border-b px-4 py-2.5">
            <Sk className="h-3 w-[82%]" />
          </TableCell>
          <TableCell className="border-hair border-b px-4 py-2.5">
            <Sk className="h-3 w-[55%]" />
          </TableCell>
          <TableCell className="w-px border-hair border-b" />
        </TableRow>
      ))}
    </>
  );
}
