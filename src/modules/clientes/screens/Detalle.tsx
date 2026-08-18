import { Fragment, useState } from "react";
import type React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronDown, Pencil } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { HojaDominio } from "@/modules/clientes/components/HojaDominio";
import { PanelCliente } from "@/modules/clientes/components/PanelCliente";
import type { Cliente, TipoDocumento } from "@/modules/clientes/data/clientes";
import {
  BIENES,
  CREDITOS,
  DOMINIOS,
  PERSONA,
  PROCESOS,
  dominioPorClave,
  type Dominio,
} from "@/modules/clientes/data/detalle";

/** Rótulo de sección y de campo: 14px / 500 / versalitas, como el resto. */
const ROTULO =
  "font-medium text-muted-foreground text-sm uppercase tracking-[var(--ls-label)]";

/** Iniciales del avatar: primera letra del nombre y del primer apellido. */
function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primera = partes[0][0];
  const segunda = partes.length > 1 ? partes[1][0] : "";
  return (primera + segunda).toUpperCase();
}

export function Detalle(): React.ReactElement {
  const [dominio, setDominio] = useState<Dominio | null>(null);
  const [hojaAbierta, setHojaAbierta] = useState(false);

  /* La identidad vive en estado para que la edición se vea. Se muta en
     memoria: no hay backend. */
  const [persona, setPersona] = useState(PERSONA);

  /** Lo editable de la identidad: tipo de documento y nombre, nada más. */
  const identidad: Cliente = {
    dn: persona.documento,
    dt: persona.tipoDocumento as TipoDocumento,
    nombre: persona.nombre,
    telefono: "",
  };

  function editarIdentidad(c: Cliente): void {
    setPersona((p) => ({
      ...p,
      // Las iniciales salen del nombre, así que se recalculan al cambiarlo.
      iniciales: iniciales(c.nombre),
      nombre: c.nombre,
      tipoDocumento: c.dt,
    }));
  }

  function abrir(clave: string): void {
    const d = dominioPorClave(clave);
    if (!d) return;
    setDominio(d);
    setHojaAbierta(true);
  }

  const bienes = BIENES.map(dominioPorClave).filter(Boolean) as Dominio[];

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Cabecera de pantalla — 60px y 20px laterales, según base.html. */}
      <header className="sticky top-0 z-5 flex h-[60px] flex-none items-center justify-between gap-4 border-border border-b bg-background px-5 max-[760px]:h-auto max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:py-3">
        <div className="flex min-w-0 items-center gap-4">
          <Button
            aria-label="Volver"
            render={<Link to="/clientes" />}
            size="icon"
            title="Volver"
            variant="outline"
          >
            <ArrowLeft />
          </Button>
          <Separator className="h-[34px] max-[760px]:hidden" orientation="vertical" />
          <div className="min-w-0">
            <h1 className="truncate font-semibold text-lg leading-[1.25] tracking-[var(--ls-snug)]">
              Detalle de cliente
            </h1>
            <p className="mt-px truncate text-muted-foreground text-sm leading-[1.25]">
              Ficha de la persona · contacto, ubicación, laboral y salud
            </p>
          </div>
        </div>

        {/* Editar identidad + accesos a los siete dominios del cliente. */}
        <div className="flex flex-none items-center gap-2">
          <PanelCliente
            cliente={identidad}
            disparador={
              <Button
                aria-label="Editar cliente"
                size="icon"
                title="Editar cliente"
                variant="outline"
              >
                <Pencil />
              </Button>
            }
            modo="editar"
            onGuardar={editarIdentidad}
          />

          {DOMINIOS.map((d) => {
            const Icono = d.icon;
            return (
              <Button
                aria-label={d.titulo}
                key={d.clave}
                onClick={() => abrir(d.clave)}
                size="icon"
                title={d.titulo}
                variant="outline"
              >
                <Icono />
              </Button>
            );
          })}
        </div>
      </header>

      {/* Sin padding alrededor y, por tanto, sin borde ni esquinas redondeadas:
          la ficha es el área de contenido, va a ras. Igual que el listado. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        {/* flex-1 para que la ficha llene el alto disponible: sin él la sección
            se ajusta a su contenido y deja el fondo de página al descubierto. */}
        <section className="flex min-h-0 flex-1 flex-col bg-card">
          {/* Identidad del cliente + sus créditos y procesos jurídicos. Es una
              cabecera, así que cumple la regla de base.html: 60px de alto,
              20px laterales, título 18px/600 y descripción 14px pegada debajo
              con 1px de separación, acciones a la derecha. */}
          <div className="flex h-[60px] flex-none items-center gap-3.5 px-5 max-[760px]:h-auto max-[760px]:flex-col max-[760px]:items-start max-[760px]:py-3">
            {/* size-9/sm:size-8, la medida de control de coss ui: entra en 60px
                junto al nombre y la cédula apilados. */}
            <Avatar className="flex-none border border-border bg-popover">
              <AvatarFallback className="font-medium">{persona.iniciales}</AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-lg leading-[1.25] tracking-[var(--ls-snug)]">
                {persona.nombre}
              </h2>
              <p className="mt-px truncate text-muted-foreground text-sm leading-[1.25] tabular-nums">
                {persona.tipoDocumento} {persona.documento}
              </p>
            </div>

            {/* Créditos y procesos jurídicos: se listan, no se editan aquí. */}
            <div className="flex flex-none items-center gap-2.5">
              <ListaDesplegable etiqueta="Créditos" total={CREDITOS.length}>
                {CREDITOS.map((c) => (
                  <div
                    className="flex items-baseline gap-3 rounded-md px-3 py-2.5 hover:bg-accent"
                    key={`${c.rol}-${c.banco}`}
                  >
                    <span className="whitespace-nowrap font-medium text-sm">{c.rol}</span>
                    <span className="whitespace-nowrap text-muted-foreground text-sm">
                      {c.banco}
                    </span>
                    <span className="ms-auto whitespace-nowrap text-base tabular-nums">
                      {c.valor}
                    </span>
                  </div>
                ))}
              </ListaDesplegable>

              <ListaDesplegable etiqueta="Procesos jurídicos" total={PROCESOS.length}>
                {PROCESOS.map((p) => (
                  <div
                    className="flex items-baseline gap-3 rounded-md px-3 py-2.5 hover:bg-accent"
                    key={p.numero}
                  >
                    <span className="whitespace-nowrap font-medium text-sm">{p.rol}</span>
                    <span className="whitespace-nowrap text-muted-foreground text-sm">
                      {p.numero}
                    </span>
                  </div>
                ))}
              </ListaDesplegable>
            </div>
          </div>

          {/* Divisor de la cabecera: --border, como manda base.html. Los de
              entre secciones son --hair, un escalón por debajo. */}
          <Separator className="flex-none" />

          {/* Secciones de resumen: solo el registro vigente de cada dominio.
              Comparten la misma rejilla para que las columnas se alineen. */}
          {PERSONA.secciones.map((s, i) => (
            <Fragment key={s.titulo}>
              {i > 0 ? <Separator className="flex-none bg-hair" /> : null}
              <SeccionFicha titulo={s.titulo}>
                {/* 5 columnas: es el número de campos de la sección más larga,
                    así ninguna reflja a una segunda fila con un solo huérfano. */}
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 min-[620px]:grid-cols-3 min-[980px]:grid-cols-5">
                  {s.campos.map((c) => (
                    <div className="min-w-0" key={c.etiqueta}>
                      <dt className={cn(ROTULO, "leading-tight")}>{c.etiqueta}</dt>
                      <dd
                        className={cn(
                          "m-0 text-base leading-tight tabular-nums [overflow-wrap:anywhere]",
                          !c.valor && "text-muted-foreground",
                        )}
                      >
                        {c.valor || "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </SeccionFicha>
            </Fragment>
          ))}

          <Separator className="flex-none bg-hair" />

          {/* Bienes: no tienen «principal», así que se listan con su conteo. */}
          <SeccionFicha titulo="Bienes">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
              {bienes.map((d) => {
                const Icono = d.icon;
                return (
                  <Button
                    className="group h-auto gap-2.5 border-transparent bg-transparent px-0 shadow-none hover:bg-transparent sm:h-auto dark:bg-transparent dark:hover:bg-transparent"
                    key={d.clave}
                    onClick={() => abrir(d.clave)}
                    variant="ghost"
                  >
                    <Icono className="size-4.5 flex-none text-muted-foreground" />
                    <span className={cn(ROTULO, "group-hover:text-foreground")}>{d.titulo}</span>
                    <Badge
                      className="h-5.5 min-w-0 rounded-full px-2 font-medium text-sm sm:h-5.5 sm:min-w-0 sm:text-sm"
                      variant="secondary"
                    >
                      {d.registros.length}
                    </Badge>
                  </Button>
                );
              })}
            </div>
          </SeccionFicha>
        </section>
      </div>

      <HojaDominio abierta={hojaAbierta} dominio={dominio} onAbiertaChange={setHojaAbierta} />
    </div>
  );
}

/**
 * Sección de la ficha: rótulo arriba y campos debajo, como en el mockup.
 * Lo compacto está en los espacios —padding, interlineado, separación entre
 * campos—, no en mover nada de sitio.
 */
function SeccionFicha({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className="px-5 py-3">
      <span className={cn(ROTULO, "mb-2 block leading-tight")}>{titulo}</span>
      {children}
    </div>
  );
}

/**
 * Desplegable de solo lectura de la cabecera. No es un `Select`: no se elige
 * nada, se consulta. Puede venir vacío — el cliente puede no tener créditos ni
 * procesos.
 */
function ListaDesplegable({
  etiqueta,
  total,
  children,
}: {
  etiqueta: string;
  total: number;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline">
            {etiqueta}
            <Badge
              className="h-5 min-w-0 rounded-full px-[7px] font-medium text-sm sm:h-5 sm:min-w-0 sm:text-sm"
              variant="secondary"
            >
              {total}
            </Badge>
            {/* El chevron gira al abrir, como en el mockup. */}
            <ChevronDown className="transition-transform duration-150 in-data-[popup-open]:rotate-180" />
          </Button>
        }
      />
      <PopoverPopup align="end" className="min-w-[280px] p-1.5">
        {total === 0 ? (
          <p className="px-3 py-4 text-center text-muted-foreground text-sm">Sin registros</p>
        ) : (
          children
        )}
      </PopoverPopup>
    </Popover>
  );
}
