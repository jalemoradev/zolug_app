import { useMemo, useState } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Search, SearchX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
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
import { cn } from "@/lib/utils";
import {
  buscar,
  CAMPOS,
  CREDITOS,
  PLACEHOLDER,
  VARIANTE_ESTADO,
  VARIANTE_ROL,
  type Campo,
  type Credito,
} from "@/modules/buscar/data/busqueda";

/** Ruta del detalle del crédito. Todo resultado lleva aquí: entrar es abrirlo. */
const RUTA_CREDITO = "/buscar/credito";

/* Celda de la tabla. `data-label` alimenta el `::before` que aparece cuando la
   tabla se apila por debajo de 820px: sin él, los valores quedan sin nombre.
   Es el mismo patrón del listado de clientes, para que ambas tablas se lean
   igual. */
const CELDA =
  "border-hair px-4 py-2.5 font-medium max-[820px]:grid max-[820px]:grid-cols-[44%_1fr] max-[820px]:items-center max-[820px]:gap-2.5 max-[820px]:border-0 max-[820px]:px-0 max-[820px]:py-[5px] max-[820px]:before:font-medium max-[820px]:before:text-muted-foreground max-[820px]:before:text-sm max-[820px]:before:content-[attr(data-label)]";

const COLUMNAS = ["Operación", "Titular", "Vínculo", "Saldo", "Estado"];

export function Busqueda(): React.ReactElement {
  const navegar = useNavigate();

  const [campo, setCampo] = useState<Campo>("dn");
  const [consulta, setConsulta] = useState("");

  const resultados = useMemo(() => buscar(CREDITOS, campo, consulta), [campo, consulta]);

  const hayConsulta = consulta.trim().length > 0;
  const total = resultados.length;

  /** Entrar al crédito: se lleva el crédito en el estado de navegación. */
  function abrir(credito: Credito): void {
    navegar(RUTA_CREDITO, { state: { credito } });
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
              Búsqueda
            </h1>
            <p className="mt-px truncate text-muted-foreground text-sm leading-[1.25]">
              Créditos por documento, nombre u operación
            </p>
          </div>
        </div>

        {/* Buscador: desplegable de campo + entrada de texto, unidos en un solo
            control. El desplegable decide POR CUÁL campo se busca. */}
        <div className="flex min-w-0 flex-1 justify-end max-[760px]:w-full max-[760px]:justify-stretch">
          <div className="flex min-w-0 max-[760px]:flex-1">
            <Select
              items={CAMPOS}
              onValueChange={(v: Campo | null) => {
                if (v) setCampo(v);
              }}
              value={campo}
            >
              <SelectTrigger
                aria-label="Buscar por"
                className="w-[136px] min-w-0 flex-none rounded-e-none font-medium"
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
                autoFocus
                className="min-w-0 sm:w-[240px]"
                inputMode={campo === "nombre" ? "text" : "numeric"}
                onChange={(e) => setConsulta(e.target.value)}
                placeholder={PLACEHOLDER[campo]}
                type="search"
                value={consulta}
              />
            </InputGroup>
          </div>
        </div>
      </header>

      {/* El panel llena el alto disponible; la tabla desplaza por dentro. */}
      <div className="flex min-h-0 flex-1">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-card">
          {!hayConsulta ? (
            <Indicacion />
          ) : total === 0 ? (
            <SinResultados />
          ) : (
            <>
              <Table
                className="border-separate border-spacing-0"
                render={<div className="min-h-0 flex-1 overflow-y-auto" />}
              >
                <TableHeader className="max-[820px]:sr-only">
                  <TableRow className="hover:bg-transparent">
                    {COLUMNAS.map((h) => (
                      <TableHead
                        className={cn(
                          "sticky top-0 z-1 h-auto border-hair border-b bg-card px-4 py-2.5 font-medium text-sm uppercase tracking-[var(--ls-label)]",
                          h === "Saldo" && "text-right",
                        )}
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
                  {resultados.map(({ credito: c, rol }) => (
                    <TableRow
                      aria-label={`Abrir operación ${c.operacion}`}
                      className="group cursor-pointer hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring max-[820px]:block max-[820px]:border-hair max-[820px]:border-b max-[820px]:px-1.5 max-[820px]:py-3"
                      key={c.id}
                      onClick={() => abrir(c)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") abrir(c);
                      }}
                      tabIndex={0}
                    >
                      {/* Operación: número tabular y el banco como línea de apoyo. */}
                      <TableCell className={cn(CELDA, "border-b")} data-label="Operación">
                        <span className="flex flex-col gap-0.5 max-[820px]:items-end">
                          <span className="tabular-nums">{c.operacion}</span>
                          <span className="text-muted-foreground text-sm">{c.banco}</span>
                        </span>
                      </TableCell>

                      <TableCell className={cn(CELDA, "border-b")} data-label="Titular">
                        {c.titular.nombre}
                      </TableCell>

                      {/* Vínculo del buscado con el crédito. En búsqueda por
                          operación no hay persona, así que no hay rol. */}
                      <TableCell className={cn(CELDA, "border-b")} data-label="Vínculo">
                        {rol ? (
                          <Badge
                            className="h-[22px] min-w-0 justify-self-start rounded-sm px-[9px] font-medium text-sm sm:h-[22px] sm:min-w-0 sm:text-sm"
                            variant={VARIANTE_ROL[rol]}
                          >
                            {rol}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground max-[820px]:justify-self-start">
                            —
                          </span>
                        )}
                      </TableCell>

                      <TableCell
                        className={cn(CELDA, "border-b text-right tabular-nums max-[820px]:text-left")}
                        data-label="Saldo"
                      >
                        {c.saldo}
                      </TableCell>

                      <TableCell className={cn(CELDA, "border-b")} data-label="Estado">
                        <Badge
                          className="h-[22px] min-w-0 justify-self-start rounded-sm px-[9px] font-medium text-sm sm:h-[22px] sm:min-w-0 sm:text-sm"
                          variant={VARIANTE_ESTADO[c.estado]}
                        >
                          {c.estado}
                        </Badge>
                      </TableCell>

                      <TableCell className="w-px border-hair border-b px-4 text-right text-muted-foreground group-hover:text-foreground max-[820px]:hidden">
                        <ChevronRight className="size-4.5" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Recuento — pegado al fondo del panel, como el paginador del listado. */}
              <div className="flex flex-none items-center justify-between gap-4 border-hair border-t px-5 py-3 font-medium text-muted-foreground text-sm tabular-nums">
                <span>
                  {total} {total === 1 ? "crédito" : "créditos"}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Estado inicial: aún no se ha escrito nada. Invita a buscar, no alarma. */
function Indicacion(): React.ReactElement {
  return (
    <Empty className="min-h-0 flex-1">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Search />
        </EmptyMedia>
        <EmptyTitle>Busca un crédito</EmptyTitle>
        <EmptyDescription>
          Escribe un documento, un nombre o un número de operación para encontrar los créditos
          vinculados.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/** La consulta no encontró créditos. */
function SinResultados(): React.ReactElement {
  return (
    <Empty className="min-h-0 flex-1">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchX />
        </EmptyMedia>
        <EmptyTitle>Sin resultados</EmptyTitle>
        <EmptyDescription>Ningún crédito coincide con la búsqueda.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
