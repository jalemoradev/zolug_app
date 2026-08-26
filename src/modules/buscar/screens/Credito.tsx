import { useState } from "react";
import type React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  Check,
  CreditCard,
  Play,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { PanelDerecho } from "@/modules/buscar/components/PanelDerecho";
import {
  ACCIONES_CREDITO,
  ACCIONES_PERSONA,
  type Accion,
  type AccionKey,
  type PersonaContacto,
} from "@/modules/buscar/data/acciones";
import type { Credito as CreditoModel } from "@/modules/buscar/data/busqueda";
import {
  codeudoresDe,
  infoCredito,
  infoTitular,
  type CampoCredito,
} from "@/modules/buscar/data/credito-detalle";

/** Rótulo de sección: 14px / 500 / versalitas, como el resto del sistema. */
const ROTULO = "font-medium text-muted-foreground text-sm uppercase tracking-[var(--ls-label)]";

/** Botón de acción (icono), compartido por las pestañas de persona y el footer. */
function BotonAccion({
  accion,
  activo,
  onClick,
}: {
  accion: Accion;
  activo: boolean;
  onClick: () => void;
}): React.ReactElement {
  const Icono = accion.icon;
  return (
    <Button
      aria-label={accion.label}
      aria-pressed={activo}
      className={cn(
        "flex-none",
        activo && "bg-brand/15 text-brand hover:bg-brand/15 hover:text-brand",
      )}
      onClick={onClick}
      size="icon"
      title={accion.label}
      variant="secondary"
    >
      <Icono />
    </Button>
  );
}

/** KPI de saldo del footer: rótulo pequeño arriba y el monto grande, en un cuadro. */
function BalanceBox({ etiqueta, valor }: { etiqueta: string; valor: string }): React.ReactElement {
  return (
    <div className="flex flex-none flex-col justify-center rounded-lg border border-border px-3.5 py-1.5">
      <span className="text-[11px] uppercase leading-tight tracking-[var(--ls-label)] text-muted-foreground">
        {etiqueta}
      </span>
      <span className="font-semibold text-lg leading-tight tabular-nums">{valor}</span>
    </div>
  );
}

/** Vista del panel izquierdo: el crédito, el titular o UN codeudor concreto. */
type Vista = "credito" | "titular" | `codeudor-${number}`;

interface OpcionVista {
  key: Vista;
  label: string;
  icon: LucideIcon;
}

/* Las vistas fijas; las de codeudor se generan una por codeudor del crédito. */
const VISTAS_FIJAS: OpcionVista[] = [
  { icon: CreditCard, key: "credito", label: "Crédito" },
  { icon: User, key: "titular", label: "Titular" },
];

/**
 * Ficha del crédito a pantalla completa, en tres zonas: a la izquierda la
 * información —que se puede cambiar entre crédito, titular y codeudores con el
 * selector de la cabecera—, a la derecha el contenido de la acción elegida en el
 * footer, y abajo la barra de acciones. Ambos lados van a ras, sin padding.
 */
export function Credito(): React.ReactElement {
  const { state } = useLocation();
  const credito = (state as { credito?: CreditoModel } | null)?.credito;

  const [vista, setVista] = useState<Vista>("credito");
  const [seleccion, setSeleccion] = useState<AccionKey | null>(null);

  /* Un ítem del selector por cada codeudor: «Codeudor 1», «Codeudor 2»… */
  const codeudores = codeudoresDe(credito);
  const opciones: OpcionVista[] = [
    ...VISTAS_FIJAS,
    ...codeudores.map((_, i) => ({
      icon: Users,
      key: `codeudor-${i}` as Vista,
      label: `Codeudor ${i + 1}`,
    })),
  ];

  const codeudorActivo = vista.startsWith("codeudor-")
    ? codeudores[Number(vista.slice("codeudor-".length))]
    : undefined;
  const tituloIzq = opciones.find((v) => v.key === vista)?.label ?? "Crédito";

  /* La persona ACTIVA para las acciones de contacto del panel derecho, según
     el modelo real (`managements` registra rol + persona): con un codeudor
     seleccionado se gestiona a ESE codeudor; en las demás vistas, al titular. */
  const personaActiva: PersonaContacto = codeudorActivo
    ? { nombre: codeudorActivo.nombre, rol: "Codeudor" }
    : { nombre: credito?.titular.nombre ?? "Marta Lucía Restrepo Ossa", rol: "Titular" };

  /* Saldos del crédito para los KPIs del footer: los mismos valores de la ficha
     (`balances`), destacados en dos cuadros. */
  const filasCredito = infoCredito(credito);
  const saldoDe = (etiqueta: string): string =>
    filasCredito.find((f) => f.etiqueta === etiqueta)?.valor ?? "—";

  /** Un segundo clic sobre la acción activa la cierra. */
  function elegir(key: AccionKey): void {
    setSeleccion((prev) => (prev === key ? null : key));
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Cabecera de pantalla — 60px y 20px laterales, como todo módulo. El
          botón de volver vive aquí, no en los paneles. */}
      <header className="sticky top-0 z-5 flex h-[60px] flex-none items-center justify-between gap-4 border-border border-b bg-background px-5 max-[760px]:h-auto max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:py-3">
        <div className="flex min-w-0 items-center gap-4">
          <Button
            aria-label="Volver"
            render={<Link to="/buscar" />}
            size="icon"
            title="Volver"
            variant="outline"
          >
            <ArrowLeft />
          </Button>
          <Separator className="h-[34px] max-[760px]:hidden" orientation="vertical" />
          <div className="min-w-0">
            <h1 className="truncate font-semibold text-lg leading-[1.25] tracking-[var(--ls-snug)]">
              Detalle de crédito
            </h1>
            <p className="mt-px truncate text-muted-foreground text-sm leading-[1.25] tabular-nums">
              {credito
                ? `Operación ${credito.operacion} · ${credito.banco}`
                : "Ficha del crédito y acciones de gestión"}
            </p>
          </div>
        </div>
      </header>

      {/* CUERPO — mitad izquierda: información; mitad derecha: acción elegida. */}
      <div className="flex min-h-0 flex-1">
        {/* IZQUIERDA — información, hasta la mitad. El selector cambia qué muestra. */}
        <aside className="flex w-1/2 flex-none flex-col border-border border-r bg-card">
          <div className="flex h-[60px] flex-none items-center gap-3 border-border border-b px-4">
            <span className={cn(ROTULO, "min-w-0 flex-1 truncate")}>{tituloIzq}</span>

            {/* Selector de vista: crédito / titular / un ítem por codeudor. */}
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    aria-label="Cambiar vista"
                    className="flex-none"
                    size="icon-sm"
                    title="Cambiar vista"
                    variant="outline"
                  >
                    <Briefcase />
                  </Button>
                }
              />
              <PopoverPopup align="end" className="min-w-[196px]">
                <div className="flex flex-col">
                  {opciones.map((v) => {
                    const Icono = v.icon;
                    const activo = v.key === vista;
                    return (
                      <PopoverClose
                        key={v.key}
                        render={
                          <button
                            className={cn(
                              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm outline-none hover:bg-accent focus-visible:bg-accent",
                              activo && "text-brand",
                            )}
                            onClick={() => setVista(v.key)}
                            type="button"
                          >
                            <Icono className="size-4 flex-none" />
                            <span className="flex-1 font-medium">{v.label}</span>
                            {activo ? <Check className="size-4 flex-none" /> : null}
                          </button>
                        }
                      />
                    );
                  })}
                  {codeudores.length === 0 ? (
                    <span className="px-2.5 py-2 text-muted-foreground text-sm">
                      Sin codeudores
                    </span>
                  ) : null}
                </div>
              </PopoverPopup>
            </Popover>
          </div>

          <div className="@container min-h-0 flex-1 overflow-y-auto">
            {codeudorActivo ? (
              <>
                {/* Banda con el nombre del codeudor elegido, y su ficha debajo. */}
                <div className="flex items-center gap-2.5 border-border border-b bg-muted/40 px-4 py-2.5">
                  <User className="size-4 flex-none text-brand" />
                  <span className="min-w-0 truncate font-medium text-sm">
                    {codeudorActivo.nombre}
                  </span>
                </div>
                <FilasInfo filas={codeudorActivo.filas} />
              </>
            ) : (
              <FilasInfo filas={vista === "titular" ? infoTitular(credito) : infoCredito(credito)} />
            )}
          </div>
        </aside>

        {/* DERECHA — información de la PERSONA. Su cabecera (segundo header) lleva
            fijas las acciones de la persona activa; debajo, la elegida. */}
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-card">
          <div className="flex h-[60px] flex-none items-center justify-end gap-2.5 overflow-x-auto border-border border-b px-4">
            {ACCIONES_PERSONA.map((a) => (
              <BotonAccion
                accion={a}
                activo={seleccion === a.key}
                key={a.key}
                onClick={() => elegir(a.key)}
              />
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            <PanelDerecho persona={personaActiva} seleccion={seleccion} />
          </div>
        </section>
      </div>

      {/* FOOTER — a la izquierda el transporte de la llamada; a la derecha los
          saldos del crédito y sus acciones. Pulsar una acción la selecciona. */}
      <footer className="flex-none border-border border-t bg-card">
        <div className="flex items-center justify-between gap-4 overflow-x-auto px-4 py-2.5">
          {/* Control de transporte + cronómetro a su derecha. */}
          <div className="flex flex-none items-center gap-3">
            <Button
              aria-label="Iniciar llamada"
              className="w-20"
              size="default"
              title="Iniciar llamada"
              variant="default"
            >
              <Play />
            </Button>
            <span className="text-muted-foreground text-sm tabular-nums">00:00</span>
          </div>

          {/* Acciones del crédito + saldos destacados a su derecha. */}
          <div className="flex flex-none items-center gap-3">
            <div className="flex flex-none items-center gap-3">
              {ACCIONES_CREDITO.map((a) => (
                <BotonAccion
                  accion={a}
                  activo={seleccion === a.key}
                  key={a.key}
                  onClick={() => elegir(a.key)}
                />
              ))}
            </div>
            <BalanceBox etiqueta="Saldo capital" valor={saldoDe("Saldo capital")} />
            <BalanceBox etiqueta="Saldo total" valor={saldoDe("Saldo total")} />
          </div>
        </div>
      </footer>
    </div>
  );
}

/**
 * Campos del crédito/persona en grilla: rótulo pequeño arriba y el valor debajo.
 * Dos columnas y, cuando el panel es ancho (container query), tres — así no
 * queda el hueco central de la disposición etiqueta-izquierda/valor-derecha.
 */
function FilasInfo({ filas }: { filas: CampoCredito[] }): React.ReactElement {
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-4 px-4 py-4 @lg:grid-cols-3">
      {filas.map((f) => (
        <div className="min-w-0" key={f.etiqueta}>
          <dt className="truncate text-muted-foreground text-sm leading-tight">{f.etiqueta}</dt>
          <dd
            className={cn(
              "m-0 mt-0.5 font-medium text-sm leading-snug [overflow-wrap:anywhere]",
              f.numerica && "tabular-nums",
            )}
          >
            {f.valor}
          </dd>
        </div>
      ))}
    </dl>
  );
}
