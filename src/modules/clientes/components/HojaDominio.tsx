import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerPopup,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Sk } from "@/components/Sk";
import { cn } from "@/lib/utils";
import type { Dominio, Registro } from "@/modules/clientes/data/detalle";

/** Celda del modal, con la etiqueta que aparece al apilarse bajo 820px. */
const CELDA =
  "border-hair px-3.5 py-2.5 font-medium max-[820px]:grid max-[820px]:grid-cols-[42%_1fr] max-[820px]:items-center max-[820px]:gap-2.5 max-[820px]:border-0 max-[820px]:px-0 max-[820px]:py-1.5 max-[820px]:before:font-medium max-[820px]:before:text-muted-foreground max-[820px]:before:text-sm max-[820px]:before:content-[attr(data-label)]";

const ENCABEZADO =
  "sticky top-0 z-1 h-auto border-hair border-b bg-popover px-3.5 py-2.5 font-medium text-sm uppercase tracking-[var(--ls-label)]";

export function HojaDominio({
  dominio,
  abierta,
  onAbiertaChange,
}: {
  dominio: Dominio | null;
  abierta: boolean;
  onAbiertaChange: (v: boolean) => void;
}): React.ReactElement | null {
  /* Los registros se mutan en memoria: marcar principal mueve el estado, «en
     uso» alterna y registrar añade una fila. No hay backend. */
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [formAbierto, setFormAbierto] = useState(false);
  const [borrador, setBorrador] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  /** Índice de la fila recién creada, para el destello de confirmación. */
  const [destello, setDestello] = useState<number | null>(null);
  const primerCampo = useRef<HTMLInputElement>(null);

  // Al abrir un dominio se parte de sus registros y se pinta el esqueleto.
  useEffect(() => {
    if (!dominio || !abierta) return;
    setRegistros(dominio.registros.map((r) => ({ ...r })));
    setFormAbierto(false);
    setBorrador({});
    setError("");
    setDestello(null);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCargando(!reduce);
    if (reduce) return;
    const t = window.setTimeout(() => setCargando(false), 360);
    return () => window.clearTimeout(t);
  }, [dominio, abierta]);

  // El destello dura lo que la animación y se apaga solo.
  useEffect(() => {
    if (destello === null) return;
    const t = window.setTimeout(() => setDestello(null), 1300);
    return () => window.clearTimeout(t);
  }, [destello]);

  useEffect(() => {
    if (formAbierto) primerCampo.current?.focus();
  }, [formAbierto]);

  if (!dominio) return null;

  const Icono = dominio.icon;
  const columnas = dominio.columnas;

  /** Selección única: marcar una desmarca las demás. */
  function marcar(indice: number): void {
    if (!dominio?.marca) return;
    const k = dominio.marca.k;
    setRegistros((prev) => prev.map((r, i) => ({ ...r, [k]: i === indice })));
  }

  /** Booleano independiente por registro. */
  function alternarUso(indice: number): void {
    if (!dominio?.uso) return;
    const k = dominio.uso.k;
    setRegistros((prev) => prev.map((r, i) => (i === indice ? { ...r, [k]: !r[k] } : r)));
  }

  function guardar(): void {
    const primera = columnas[0];
    if (!borrador[primera.k]?.trim()) {
      setError(`Escriba ${primera.etiqueta.toLowerCase()}.`);
      primerCampo.current?.focus();
      return;
    }

    const nuevo: Registro = {};
    for (const c of columnas) nuevo[c.k] = (borrador[c.k] ?? "").trim();
    if (dominio?.marca) nuevo[dominio.marca.k] = false;
    if (dominio?.uso) nuevo[dominio.uso.k] = false;

    // El índice se calcula FUERA del actualizador: meter un `setState` dentro
    // es un efecto secundario, y React puede ejecutar el actualizador dos veces.
    setDestello(registros.length);
    setRegistros((prev) => [...prev, nuevo]);
    setFormAbierto(false);
    setBorrador({});
    setError("");
  }

  const vacio = registros.length === 0;
  const conteo = `${registros.length} ${registros.length === 1 ? "registro" : "registros"}`;

  return (
    <Drawer onOpenChange={onAbiertaChange} open={abierta} position="bottom">
      {/* variant="straight": el mockup pide esquinas rectas y ancho completo. */}
      <DrawerPopup
        className="max-h-[86vh] bg-card"
        showBar
        variant="straight"
      >
        <div className="flex flex-none items-center gap-3.5 px-7 pt-3.5 pb-4 max-[820px]:px-4">
          <span className="grid size-10 flex-none place-items-center rounded-xl border border-border bg-popover text-brand">
            <Icono className="size-5" />
          </span>

          <div className="flex min-w-0 flex-col gap-px">
            <DrawerTitle className="font-semibold text-xl tracking-[var(--ls-snug)]">
              {dominio.titulo}
            </DrawerTitle>
            {/* El subtítulo enseña la regla de marcado del dominio. */}
            <DrawerDescription className="text-muted-foreground text-sm">
              {conteo} · {dominio.pista}
            </DrawerDescription>
          </div>

          <div className="ms-auto flex flex-none items-center gap-2.5">
            {/* El botón se oculta mientras el formulario está abierto. */}
            {!formAbierto ? (
              <Button onClick={() => setFormAbierto(true)}>
                <Plus />
                Agregar
              </Button>
            ) : null}
            <DrawerClose
              render={
                <Button aria-label="Cerrar" size="icon" variant="outline">
                  <X />
                </Button>
              }
            />
          </div>
        </div>

        <Separator className="flex-none bg-hair" />

        <div className="min-h-0 flex-1 overflow-auto px-7 pt-4 pb-7 max-[820px]:px-4">
          {formAbierto ? (
            <form
              className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4 gap-y-3.5 rounded-xl border border-border bg-background p-4.5"
              // noValidate: sin él el navegador corta el submit con su propio
              // globo («Completa este campo») y nunca se ve el mensaje del
              // sistema, que va en español y dice qué campo falta. El `required`
              // se conserva porque es lo que anuncia el lector de pantalla.
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                guardar();
              }}
            >
              {columnas.map((c, i) => (
                <div className="flex min-w-0 flex-col gap-1.5" key={c.k}>
                  <Label
                    className="font-medium text-muted-foreground text-sm uppercase tracking-[var(--ls-label)] sm:text-sm"
                    htmlFor={`campo-${c.k}`}
                  >
                    {c.etiqueta}
                  </Label>
                  <Input
                    id={`campo-${c.k}`}
                    inputMode={c.inputMode}
                    onChange={(e) => setBorrador((b) => ({ ...b, [c.k]: e.target.value }))}
                    placeholder={c.etiqueta}
                    ref={i === 0 ? primerCampo : undefined}
                    required={i === 0}
                    type={c.tipo ?? "text"}
                    value={borrador[c.k] ?? ""}
                  />
                </div>
              ))}

              {error ? (
                <p className="col-span-full m-0 text-destructive-foreground text-sm">{error}</p>
              ) : null}

              <div className="col-span-full flex justify-end gap-2.5 pt-0.5">
                <Button type="submit">Guardar</Button>
                <Button
                  onClick={() => {
                    setFormAbierto(false);
                    setError("");
                  }}
                  type="button"
                  variant="outline"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          ) : null}

          {cargando ? (
            <TablaEsqueleto columnas={columnas.length} />
          ) : vacio ? (
            <Empty className="py-13 md:py-13">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Icono />
                </EmptyMedia>
                <EmptyTitle>Sin registros</EmptyTitle>
                <EmptyDescription>
                  Aún no hay {dominio.titulo.toLowerCase()}. Use «Agregar» para registrar el primero.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table className="border-separate border-spacing-0">
              <TableHeader className="max-[820px]:sr-only">
                <TableRow className="hover:bg-transparent">
                  {columnas.map((c) => (
                    <TableHead className={ENCABEZADO} key={c.k}>
                      {c.etiqueta}
                    </TableHead>
                  ))}
                  {dominio.uso ? (
                    <TableHead className={cn(ENCABEZADO, "w-px border-hair border-s text-end ps-5")}>
                      {dominio.uso.etiqueta}
                    </TableHead>
                  ) : null}
                  {dominio.marca ? (
                    <TableHead
                      className={cn(
                        ENCABEZADO,
                        "w-px text-end",
                        !dominio.uso && "border-hair border-s ps-5",
                      )}
                    >
                      {dominio.marca.etiqueta}
                    </TableHead>
                  ) : null}
                </TableRow>
              </TableHeader>

              <TableBody>
                {registros.map((r, i) => {
                  const marcada = Boolean(dominio.marca && r[dominio.marca.k]);
                  return (
                    <TableRow
                      className={cn(
                        // La fila marcada es el ancla visual del dominio.
                        marcada && "bg-brand/8 hover:bg-brand/13",
                        i === destello && "animate-[destello_1.3s_ease] motion-reduce:animate-none",
                        "max-[820px]:block max-[820px]:border-hair max-[820px]:border-b max-[820px]:px-1 max-[820px]:py-3",
                      )}
                      // biome-ignore lint/suspicious/noArrayIndexKey: los registros no tienen id
                      key={i}
                    >
                      {columnas.map((c, j) => {
                        const v = r[c.k];
                        const sinValor = v === "" || v === undefined || v === null;
                        return (
                          <TableCell
                            className={cn(
                              CELDA,
                              "border-b",
                              c.numerica && "tabular-nums",
                              marcada && j === 0 && "font-semibold",
                            )}
                            data-label={c.etiqueta}
                            key={c.k}
                          >
                            {sinValor ? <span className="text-muted-foreground">—</span> : String(v)}
                          </TableCell>
                        );
                      })}

                      {dominio.uso ? (
                        <TableCell
                          className={cn(CELDA, "w-px border-hair border-b border-s ps-5 text-end")}
                          data-label={dominio.uso.etiqueta}
                        >
                          <Switch
                            aria-label={dominio.uso.etiqueta}
                            checked={Boolean(r[dominio.uso.k])}
                            onCheckedChange={() => alternarUso(i)}
                          />
                        </TableCell>
                      ) : null}

                      {dominio.marca ? (
                        <TableCell
                          className={cn(
                            CELDA,
                            "w-px border-hair border-b text-end",
                            !dominio.uso && "border-s ps-5",
                          )}
                          data-label={dominio.marca.etiqueta}
                        >
                          <RadioGroup
                            className="items-end"
                            onValueChange={() => marcar(i)}
                            value={marcada ? "on" : ""}
                          >
                            <Label className="inline-flex cursor-pointer items-center gap-2">
                              <RadioGroupItem
                                aria-label={
                                  marcada
                                    ? dominio.marca.etiqueta
                                    : `Marcar como ${dominio.marca.etiqueta.toLowerCase()}`
                                }
                                // El ya marcado se deshabilita: desmarcarlo dejaría
                                // el dominio sin registro vigente.
                                disabled={marcada}
                                value="on"
                              />
                              <span
                                className={cn(
                                  "text-sm",
                                  marcada ? "text-brand" : "text-muted-foreground",
                                )}
                              >
                                {marcada ? dominio.marca.etiqueta : "Marcar"}
                              </span>
                            </Label>
                          </RadioGroup>
                        </TableCell>
                      ) : null}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </DrawerPopup>
    </Drawer>
  );
}

/**
 * Esqueleto del modal: mismas columnas y misma altura de fila que el dato real,
 * con anchos variados para que parezca texto y no una tabla vacía.
 * Los anchos son clases estáticas: Tailwind no genera las que se componen
 * en tiempo de ejecución.
 */
const ANCHOS_SK = ["w-[38%]", "w-[24%]", "w-[30%]", "w-[20%]", "w-[34%]", "w-[26%]"];

function TablaEsqueleto({ columnas }: { columnas: number }): React.ReactElement {
  return (
    <div>
      {Array.from({ length: 3 }, (_, i) => (
        <div
          className="flex items-center gap-7 border-hair border-b px-3.5 py-4"
          // biome-ignore lint/suspicious/noArrayIndexKey: filas idénticas
          key={i}
        >
          {Array.from({ length: columnas }, (_, j) => (
            <Sk
              className={cn("h-3", ANCHOS_SK[j % ANCHOS_SK.length])}
              // biome-ignore lint/suspicious/noArrayIndexKey: barras idénticas
              key={j}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
