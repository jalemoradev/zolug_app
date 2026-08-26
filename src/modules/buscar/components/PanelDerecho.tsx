import { useState } from "react";
import type React from "react";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  ChevronDown,
  DollarSign,
  Handshake,
  HeartPulse,
  House,
  Mail,
  MapPin,
  MessageSquare,
  MousePointerClick,
  Phone,
  PhoneCall,
  Plus,
  SquarePen,
  Tags,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  ACCIONES,
  correosDe,
  telefonosDe,
  TIPOS_TELEFONO,
  type AccionKey,
  type PersonaContacto,
  type Telefono,
} from "@/modules/buscar/data/acciones";
import {
  ACUERDO,
  GESTIONES,
  PAGOS,
  type EstadoCuota,
  type Gestion,
} from "@/modules/buscar/data/historial";
import { ESTADOS, subestadosDe } from "@/modules/buscar/data/estados";
import {
  propiedadesDe,
  residenciasDe,
  saludDe,
  trabajosDe,
  type AfiliacionSalud,
  type Residencia,
  type Trabajo,
} from "@/modules/buscar/data/persona";

/**
 * Panel derecho del crédito. Muestra el contenido de la acción seleccionada en
 * el footer, a ras como el panel izquierdo.
 *
 * Las acciones de CONTACTO (llamar/mensaje/correo) y las de SITUACIÓN
 * (propiedades/eps/trabajo) están ligadas a la persona activa —titular o
 * codeudor, según la vista del panel izquierdo—, porque en el modelo real esos
 * registros cuelgan de un client_id (`managements`, `client_properties`,
 * `client_health`, `client_jobs`). Nota/pago/recordatorio son del crédito.
 */
export function PanelDerecho({
  seleccion,
  persona,
}: {
  seleccion: AccionKey | null;
  persona: PersonaContacto;
}): React.ReactElement {
  if (!seleccion) return <SinSeleccion />;
  if (seleccion === "llamar") return <PanelLlamar persona={persona} />;
  if (seleccion === "mensaje") return <PanelMensaje persona={persona} />;
  if (seleccion === "correo") return <PanelCorreo persona={persona} />;
  if (seleccion === "nota") return <PanelNota />;
  if (seleccion === "pago") return <PanelPago />;
  if (seleccion === "recordatorio") return <PanelRecordatorio />;
  if (seleccion === "propiedades") return <PanelPropiedades persona={persona} />;
  if (seleccion === "residencias") return <PanelResidencias persona={persona} />;
  if (seleccion === "eps") return <PanelEps persona={persona} />;
  if (seleccion === "trabajo") return <PanelTrabajo persona={persona} />;
  if (seleccion === "estado") return <PanelEstado />;

  const accion = ACCIONES.find((a) => a.key === seleccion);
  return <PorDefinir icon={accion?.icon ?? MousePointerClick} label={accion?.label ?? ""} />;
}

/* ── piezas compartidas ──────────────────────────────────────────────────── */

/**
 * Columna a ras: cabecera de 60px (icono + título + persona + acción opcional),
 * cuerpo que desplaza por dentro y un pie fijo opcional. Misma banda de 60px
 * que el panel izquierdo, para que las cabeceras y el divisor se alineen.
 */
function PanelSeccion({
  icon: Icon,
  titulo,
  persona,
  accion,
  pie,
  children,
}: {
  icon: LucideIcon;
  titulo: string;
  /** A quién pertenece lo listado. Solo en las acciones de contacto. */
  persona?: PersonaContacto;
  accion?: React.ReactNode;
  pie?: React.ReactNode;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-[60px] flex-none items-center gap-2.5 border-border border-b px-4">
        <Icon className="size-4.5 flex-none text-brand" />
        <h2 className="min-w-0 truncate font-medium text-sm">{titulo}</h2>
        {persona ? (
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <Badge className="flex-none" variant="secondary">
              {persona.rol}
            </Badge>
            <span className="min-w-0 truncate text-muted-foreground text-sm">{persona.nombre}</span>
          </span>
        ) : (
          <span className="flex-1" />
        )}
        {accion}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {pie}
    </div>
  );
}

/** Paginador de solo lectura del mockup: «Pág 1 de 100» + anterior/siguiente. */
function Paginador(): React.ReactElement {
  return (
    <div className="flex flex-none items-center justify-between border-hair border-t px-4 py-2.5">
      <span className="text-muted-foreground text-sm tabular-nums">Pág 1 de 100</span>
      <div className="flex items-center gap-1.5">
        <Button aria-label="Anterior" size="icon-sm" variant="outline">
          <ArrowLeft />
        </Button>
        <Button aria-label="Siguiente" size="icon-sm" variant="outline">
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

/** Fila en acordeón: cabecera + chevron; abre el detalle en su lugar. */
function ItemAcordeon({
  cabecera,
  abierto,
  onToggle,
  children,
}: {
  cabecera: React.ReactNode;
  abierto: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className="border-hair border-b">
      <button
        aria-expanded={abierto}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left outline-none hover:bg-accent focus-visible:bg-accent"
        onClick={onToggle}
        type="button"
      >
        {cabecera}
        <ChevronDown
          className={cn(
            "size-4 flex-none text-muted-foreground transition-transform duration-150",
            abierto && "rotate-180",
          )}
        />
      </button>
      {abierto ? <div className="border-hair border-t bg-muted/40 px-4 py-3">{children}</div> : null}
    </div>
  );
}

/** Flags de un registro de contacto, como en BD: principal + en uso. */
function FlagsContacto({
  esPrincipal,
  enUso,
}: {
  esPrincipal: boolean;
  enUso: boolean;
}): React.ReactElement {
  return (
    <span className="flex flex-none items-center gap-1.5">
      {esPrincipal ? <Badge variant="info">Principal</Badge> : null}
      <Badge variant={enUso ? "success" : "outline"}>{enUso ? "En uso" : "Sin uso"}</Badge>
    </span>
  );
}

/**
 * Alta de un registro en un drawer lateral derecho. El `＋` de la cabecera es el
 * disparador; el formulario va en el cuerpo y las acciones (Cancelar/confirmar)
 * en el pie. Reemplaza al antiguo formulario desplegable dentro del panel.
 */
function DrawerAlta({
  etiqueta,
  titulo,
  descripcion,
  confirmar = "Crear",
  children,
}: {
  /** Texto accesible del botón `＋` que abre el drawer. */
  etiqueta: string;
  titulo: string;
  descripcion?: string;
  confirmar?: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Drawer position="right">
      <DrawerTrigger
        render={
          <Button aria-label={etiqueta} size="icon-sm" title={etiqueta} variant="outline">
            <Plus />
          </Button>
        }
      />
      <DrawerPopup
        backdropClassName="bg-black/10 backdrop-blur-none"
        position="right"
      >
        <DrawerHeader>
          <DrawerTitle>{titulo}</DrawerTitle>
          {descripcion ? <DrawerDescription>{descripcion}</DrawerDescription> : null}
        </DrawerHeader>
        <DrawerPanel>{children}</DrawerPanel>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline">Cancelar</Button>} />
          <Button>{confirmar}</Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}

/* ── llamar: Lista telefónica de la persona activa ───────────────────────── */

function PanelLlamar({ persona }: { persona: PersonaContacto }): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);
  const telefonos = telefonosDe(persona.rol);

  return (
    <PanelSeccion
      accion={
        <DrawerAlta
          descripcion={`Nuevo teléfono para ${persona.nombre}`}
          etiqueta="Agregar teléfono"
          titulo="Agregar teléfono"
        >
          <FormularioTelefono />
        </DrawerAlta>
      }
      icon={Phone}
      persona={persona}
      pie={<Paginador />}
      titulo="Lista telefónica"
    >
      {telefonos.map((t, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={<CabeceraTelefono telefono={t} />}
          key={t.codigo}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm">
              <span className="tabular-nums">({t.codigo})</span>{" "}
              <span className="text-muted-foreground">{t.tipo}</span>
            </span>
            <FlagsContacto enUso={t.enUso} esPrincipal={t.esPrincipal} />
          </div>
          <p className="mt-2 text-muted-foreground text-sm">
            Descripción: <span className="text-foreground">{t.descripcion}</span>
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <Button aria-label="Llamar a este número" size="icon-sm" variant="outline">
              <PhoneCall />
            </Button>
            <div className="flex items-center gap-2">
              <Button disabled={t.esPrincipal} size="sm" variant="outline">
                {t.esPrincipal ? "Principal" : "Marcar principal"}
              </Button>
              <Button disabled={t.enUso} size="sm" variant="outline">
                {t.enUso ? "En uso" : "Marcar en uso"}
              </Button>
            </div>
          </div>
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/** Cabecera de la fila de teléfono: número + su descripción como apoyo. */
function CabeceraTelefono({ telefono }: { telefono: Telefono }): React.ReactElement {
  return (
    <span className="flex min-w-0 flex-1 items-baseline gap-3">
      <span className="font-medium text-sm tabular-nums">{telefono.numero}</span>
      <span className="min-w-0 truncate text-muted-foreground text-sm">{telefono.descripcion}</span>
    </span>
  );
}

/** Campos de alta de teléfono (solo visual). El botón Crear vive en el drawer. */
function FormularioTelefono(): React.ReactElement {
  return (
    <div className="grid gap-4">
      <label className="grid gap-1.5">
        <span className="font-medium text-muted-foreground text-sm">Teléfono</span>
        <InputGroup>
          <InputGroupAddon>
            <Phone />
          </InputGroupAddon>
          <InputGroupInput inputMode="numeric" placeholder="Número" type="tel" />
        </InputGroup>
      </label>

      <label className="grid gap-1.5">
        <span className="font-medium text-muted-foreground text-sm">Tipo</span>
        <Select items={TIPOS_TELEFONO}>
          <SelectTrigger className="w-full font-medium">
            <SelectValue placeholder="Selecciona…" />
          </SelectTrigger>
          <SelectPopup alignItemWithTrigger={false}>
            {TIPOS_TELEFONO.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </label>

      <label className="grid gap-1.5">
        <span className="font-medium text-muted-foreground text-sm">Descripción</span>
        <Textarea placeholder="Detalle del teléfono…" />
      </label>
    </div>
  );
}

/* ── mensaje: teléfonos EN USO de la persona activa ──────────────────────── */

function PanelMensaje({ persona }: { persona: PersonaContacto }): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);
  /* Disponibles para mensajería = los que están en uso (`in_use`). */
  const disponibles = telefonosDe(persona.rol).filter((t) => t.enUso);

  return (
    <PanelSeccion
      icon={MessageSquare}
      persona={persona}
      pie={<Paginador />}
      titulo="Mensajería"
    >
      {disponibles.map((t, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={<CabeceraTelefono telefono={t} />}
          key={t.codigo}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          {/* Abrir un número ofrece las plantillas de envío: recordatorio de
              acuerdo (`agreements`) y descuento de campaña (`condonations`). */}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline">
              Recordatorio acuerdo
            </Button>
            <Button size="sm" variant="outline">
              Descuento campaña
            </Button>
          </div>
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/* ── correo: correos de la persona activa ────────────────────────────────── */

function PanelCorreo({ persona }: { persona: PersonaContacto }): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);
  const correos = correosDe(persona.rol);

  return (
    <PanelSeccion icon={Mail} persona={persona} pie={<Paginador />} titulo="Correos">
      {correos.map((c, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={
            <span className="flex min-w-0 flex-1 items-baseline gap-3">
              <span className="min-w-0 truncate font-medium text-sm">{c.email}</span>
              <span className="min-w-0 truncate text-muted-foreground text-sm">
                {c.descripcion}
              </span>
            </span>
          }
          key={c.email}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          <div className="flex items-center justify-between gap-3">
            <FlagsContacto enUso={c.enUso} esPrincipal={c.esPrincipal} />
            <Button size="sm" variant="outline">
              Redactar correo
            </Button>
          </div>
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/* ── nota: historial de gestiones del crédito (`managements`) ────────────── */

function PanelNota(): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);

  return (
    <PanelSeccion
      accion={
        <DrawerAlta
          confirmar="Guardar nota"
          descripcion="Nueva gestión del crédito"
          etiqueta="Agregar nota"
          titulo="Agregar gestión"
        >
          <label className="grid gap-1.5">
            <span className="font-medium text-muted-foreground text-sm">Nota</span>
            <Textarea placeholder="Escribe la gestión…" />
          </label>
        </DrawerAlta>
      }
      icon={SquarePen}
      pie={<Paginador />}
      titulo="Gestiones"
    >
      {GESTIONES.map((g, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={<CabeceraGestion gestion={g} />}
          key={`${g.fecha}-${g.tipo}`}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          <p className="text-sm">{g.texto}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              {g.rol ? <Badge variant="secondary">{g.rol}</Badge> : null}
              {g.contacto ? (
                <span className="text-muted-foreground text-sm tabular-nums">{g.contacto}</span>
              ) : null}
              {g.automatica ? <Badge variant="outline">Automática</Badge> : null}
            </span>
            <span className="text-muted-foreground text-sm">{g.asesor}</span>
          </div>
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/** Cabecera de la fila de gestión: fecha + tipo + arranque del texto. */
function CabeceraGestion({ gestion }: { gestion: Gestion }): React.ReactElement {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className="flex-none font-medium text-sm tabular-nums">{gestion.fecha}</span>
      <Badge className="flex-none" variant="secondary">
        {gestion.tipo}
      </Badge>
      <span className="min-w-0 truncate text-muted-foreground text-sm">{gestion.texto}</span>
    </span>
  );
}

/* ── pago: historial de pagos del crédito (`payments`) ───────────────────── */

function PanelPago(): React.ReactElement {
  return (
    <PanelSeccion icon={DollarSign} pie={<Paginador />} titulo="Pagos">
      {PAGOS.map((p) => (
        <div
          className="flex items-baseline justify-between gap-4 border-hair border-b px-4 py-3"
          key={p.fecha}
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="font-medium text-sm tabular-nums">{p.fecha}</span>
            <span className="min-w-0 truncate text-muted-foreground text-sm">{p.asesor}</span>
          </span>
          <span className="flex-none font-medium text-sm tabular-nums">{p.monto}</span>
        </div>
      ))}
    </PanelSeccion>
  );
}

/* ── recordatorio: acuerdo de pago (`agreements` + cuotas) ───────────────── */

/** Color del estado de cada cuota del acuerdo. */
const VARIANTE_CUOTA: Record<EstadoCuota, "success" | "outline" | "error"> = {
  Pagada: "success",
  Pendiente: "outline",
  Vencida: "error",
};

function PanelRecordatorio(): React.ReactElement {
  return (
    <PanelSeccion
      accion={<Badge variant="info">{ACUERDO.estado}</Badge>}
      icon={Handshake}
      titulo="Acuerdo de pago"
    >
      {/* Resumen del acuerdo: los campos de `agreements`. */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-hair border-b px-4 py-3 min-[560px]:grid-cols-4">
        {[
          { etiqueta: "Monto total", valor: ACUERDO.total },
          { etiqueta: "Cuotas", valor: `${ACUERDO.meses} meses` },
          { etiqueta: "Día de pago", valor: `Día ${ACUERDO.diaPago}` },
          { etiqueta: "Pactado con", valor: ACUERDO.pactadoCon },
        ].map((c) => (
          <div className="min-w-0" key={c.etiqueta}>
            <dt className="text-muted-foreground text-sm leading-tight">{c.etiqueta}</dt>
            <dd className="m-0 font-medium text-sm leading-tight tabular-nums">{c.valor}</dd>
          </div>
        ))}
      </dl>

      {ACUERDO.cuotas.map((c) => (
        <div
          className="flex items-center justify-between gap-4 border-hair border-b px-4 py-3"
          key={c.numero}
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="flex-none font-medium text-sm tabular-nums">Cuota {c.numero}</span>
            <span className="text-muted-foreground text-sm tabular-nums">vence {c.vence}</span>
          </span>
          <span className="flex flex-none items-center gap-3">
            <span className="font-medium text-sm tabular-nums">{c.monto}</span>
            <Badge variant={VARIANTE_CUOTA[c.estado]}>{c.estado}</Badge>
          </span>
        </div>
      ))}

      {/* Quién pactó el acuerdo, como cierre de la ficha. */}
      <p className="px-4 py-3 text-muted-foreground text-sm">
        Registrado por <span className="text-foreground">{ACUERDO.asesor}</span>
      </p>
    </PanelSeccion>
  );
}

/* ── propiedades: bienes de la persona activa (`client_properties`) ──────── */

function PanelPropiedades({ persona }: { persona: PersonaContacto }): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);
  const propiedades = propiedadesDe(persona.rol);

  return (
    <PanelSeccion icon={House} persona={persona} pie={<Paginador />} titulo="Propiedades">
      {propiedades.map((p, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={
            <span className="flex min-w-0 flex-1 items-baseline gap-3">
              <span className="flex-none font-medium text-sm">{p.tipo}</span>
              <span className="min-w-0 truncate text-muted-foreground text-sm">{p.direccion}</span>
            </span>
          }
          key={p.direccion}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          <p className="text-sm">
            {p.direccion}
            <span className="text-muted-foreground">
              {" "}
              · {p.barrio}, {p.ciudad}, {p.departamento}
            </span>
          </p>
          <p className="mt-2 text-muted-foreground text-sm">
            Descripción: <span className="text-foreground">{p.descripcion}</span>
          </p>
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/* ── residencias: histórico residencial de la persona (`client_residences`) ─ */

function PanelResidencias({ persona }: { persona: PersonaContacto }): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);
  const residencias = residenciasDe(persona.rol);

  return (
    <PanelSeccion
      accion={
        <DrawerAlta
          confirmar="Guardar residencia"
          descripcion={`Nueva residencia para ${persona.nombre}`}
          etiqueta="Agregar residencia"
          titulo="Agregar residencia"
        >
          <FormularioResidencia />
        </DrawerAlta>
      }
      icon={MapPin}
      persona={persona}
      pie={<Paginador />}
      titulo="Residencias"
    >
      {residencias.map((r, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={<CabeceraResidencia residencia={r} />}
          key={`${r.direccion || r.descripcion}-${i}`}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          <div className="flex items-center gap-1.5">
            <Badge variant={r.esVigente ? "success" : "outline"}>
              {r.esVigente ? "Vigente" : "Anterior"}
            </Badge>
            {r.enExterior ? <Badge variant="info">Exterior</Badge> : null}
          </div>
          {r.enExterior ? (
            <p className="mt-2 text-sm">{r.descripcion}</p>
          ) : (
            <>
              <p className="mt-2 text-sm">
                {r.direccion}
                <span className="text-muted-foreground">
                  {" "}
                  · {r.barrio}, {r.ciudad}, {r.departamento}
                </span>
              </p>
              {r.descripcion ? (
                <p className="mt-2 text-muted-foreground text-sm">
                  Descripción: <span className="text-foreground">{r.descripcion}</span>
                </p>
              ) : null}
            </>
          )}
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/** Cabecera de la fila de residencia: ciudad (o «Exterior») + apoyo. */
function CabeceraResidencia({ residencia }: { residencia: Residencia }): React.ReactElement {
  return (
    <span className="flex min-w-0 flex-1 items-baseline gap-3">
      <span className="flex-none font-medium text-sm">
        {residencia.enExterior ? "Exterior" : residencia.ciudad}
      </span>
      <span className="min-w-0 truncate text-muted-foreground text-sm">
        {residencia.enExterior ? residencia.descripcion : residencia.direccion}
      </span>
    </span>
  );
}

/** Campos de alta de residencia. «Exterior» (is_abroad) oculta la ubicación
    nacional, que en BD queda en null; el resto es la descripción. */
function FormularioResidencia(): React.ReactElement {
  const [enExterior, setEnExterior] = useState(false);

  return (
    <div className="grid gap-4">
      <label className="flex items-center justify-between gap-4" data-slot="label">
        <span className="grid gap-0.5">
          <span className="font-medium text-sm">Reside en el exterior</span>
          <span className="text-muted-foreground text-sm">
            Sin ubicación nacional; solo descripción.
          </span>
        </span>
        <Switch checked={enExterior} onCheckedChange={setEnExterior} />
      </label>

      {enExterior ? null : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5">
              <span className="font-medium text-muted-foreground text-sm">Departamento</span>
              <Input placeholder="Departamento" />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-muted-foreground text-sm">Ciudad</span>
              <Input placeholder="Ciudad" />
            </label>
          </div>
          <label className="grid gap-1.5">
            <span className="font-medium text-muted-foreground text-sm">Barrio o vereda</span>
            <Input placeholder="Barrio o vereda" />
          </label>
          <label className="grid gap-1.5">
            <span className="font-medium text-muted-foreground text-sm">Dirección</span>
            <Textarea placeholder="Dirección o indicaciones…" />
          </label>
        </>
      )}

      <label className="grid gap-1.5">
        <span className="font-medium text-muted-foreground text-sm">Descripción</span>
        <Textarea placeholder="Detalle de la residencia…" />
      </label>

      <label className="flex items-center justify-between gap-4" data-slot="label">
        <span className="grid gap-0.5">
          <span className="font-medium text-sm">Residencia vigente</span>
          <span className="text-muted-foreground text-sm">
            Marca esta como la residencia actual.
          </span>
        </span>
        <Switch defaultChecked />
      </label>
    </div>
  );
}

/* ── eps: afiliación en salud de la persona activa (`clients.health_*`) ──── */

/** Color del estado de la afiliación. */
const VARIANTE_SALUD: Record<AfiliacionSalud["estado"], "success" | "error" | "outline"> = {
  Activa: "success",
  Retirada: "outline",
  Suspendida: "error",
};

function PanelEps({ persona }: { persona: PersonaContacto }): React.ReactElement {
  /* Una sola afiliación por persona, sin histórico: son columnas de `clients`
     y registrar otra sobrescribe la anterior. Ficha de campos, no lista. */
  const salud = saludDe(persona.rol);

  return (
    <PanelSeccion
      accion={
        salud ? <Badge variant={VARIANTE_SALUD[salud.estado]}>{salud.estado}</Badge> : undefined
      }
      icon={HeartPulse}
      persona={persona}
      titulo="EPS"
    >
      {salud ? (
        <dl>
          {[
            { etiqueta: "Entidad", valor: salud.entidad },
            { etiqueta: "Régimen", valor: salud.regimen },
          ].map((f) => (
            <div
              className="flex items-start justify-between gap-4 border-hair border-b px-4 py-2.5"
              key={f.etiqueta}
            >
              <dt className="flex-none pt-px text-muted-foreground text-sm">{f.etiqueta}</dt>
              <dd className="m-0 text-right font-medium text-sm">{f.valor}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="px-4 py-3 text-muted-foreground text-sm">Sin afiliación registrada.</p>
      )}
    </PanelSeccion>
  );
}

/* ── trabajo: empleos de la persona activa (`client_jobs`) ───────────────── */

function PanelTrabajo({ persona }: { persona: PersonaContacto }): React.ReactElement {
  const [abierto, setAbierto] = useState<number | null>(0);
  const trabajos = trabajosDe(persona.rol);

  return (
    <PanelSeccion icon={BriefcaseBusiness} persona={persona} pie={<Paginador />} titulo="Trabajo">
      {trabajos.map((t, i) => (
        <ItemAcordeon
          abierto={abierto === i}
          cabecera={<CabeceraTrabajo trabajo={t} />}
          key={t.empresa}
          onToggle={() => setAbierto((prev) => (prev === i ? null : i))}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm">
              <span className="font-medium tabular-nums">{t.salario}</span>{" "}
              <span className="text-muted-foreground">mensuales</span>
            </span>
            <Badge variant={t.esActivo ? "success" : "outline"}>
              {t.esActivo ? "Activo" : "Inactivo"}
            </Badge>
          </div>
          <p className="mt-2 text-sm">
            {t.direccion}
            <span className="text-muted-foreground">
              {" "}
              · {t.barrio}, {t.ciudad}, {t.departamento}
            </span>
          </p>
          <p className="mt-2 text-muted-foreground text-sm">
            Teléfono: <span className="text-foreground tabular-nums">{t.telefonoEmpresa}</span>
          </p>
        </ItemAcordeon>
      ))}
    </PanelSeccion>
  );
}

/** Cabecera de la fila de trabajo: empresa + estado como apoyo. */
function CabeceraTrabajo({ trabajo }: { trabajo: Trabajo }): React.ReactElement {
  return (
    <span className="flex min-w-0 flex-1 items-baseline gap-3">
      <span className="min-w-0 truncate font-medium text-sm">{trabajo.empresa}</span>
      <span className="flex-none text-muted-foreground text-sm">
        {trabajo.esActivo ? "Empleo actual" : "Anterior"}
      </span>
    </span>
  );
}

/* ── estado: tipificación del crédito (`processes` + catálogos) ──────────── */

function PanelEstado(): React.ReactElement {
  const [estado, setEstado] = useState<string | null>(null);
  const [subestado, setSubestado] = useState<string | null>(null);

  /* El subestado PERTENECE al estado (FK en `types_credit_sub_statuses`):
     cambiar el estado filtra las opciones y descarta el subestado elegido. */
  const subestados = subestadosDe(estado);

  return (
    <PanelSeccion icon={Tags} titulo="Cambiar estado">
      <div className="grid gap-3 px-4 py-4">
        <label className="grid gap-1.5">
          <span className="font-medium text-muted-foreground text-sm">Estado</span>
          <Select
            items={ESTADOS.map((e) => ({ label: e.label, value: e.code }))}
            onValueChange={(v: string | null) => {
              setEstado(v);
              setSubestado(null);
            }}
            value={estado}
          >
            <SelectTrigger className="w-full font-medium">
              <SelectValue placeholder="Selecciona un estado…" />
            </SelectTrigger>
            {/* Sin alinear el ítem con el trigger: en triggers anchos ese modo
                expande y desplaza el popup fuera del panel. Cae debajo, a ras. */}
            <SelectPopup alignItemWithTrigger={false}>
              {ESTADOS.map((e) => (
                <SelectItem key={e.code} value={e.code}>
                  {e.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </label>

        <label className="grid gap-1.5">
          <span className="font-medium text-muted-foreground text-sm">Sub estado</span>
          <Select
            disabled={!estado}
            items={subestados.map((s) => ({ label: s.label, value: s.code }))}
            onValueChange={(v: string | null) => setSubestado(v)}
            value={subestado}
          >
            <SelectTrigger className="w-full font-medium">
              <SelectValue
                placeholder={estado ? "Selecciona un sub estado…" : "Primero elige el estado"}
              />
            </SelectTrigger>
            <SelectPopup alignItemWithTrigger={false}>
              {subestados.map((s) => (
                <SelectItem key={s.code} value={s.code}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </label>

        <Button className="w-full" disabled={!estado || !subestado}>
          Guardar estado
        </Button>
      </div>
    </PanelSeccion>
  );
}

/* ── acciones aún sin contenido ──────────────────────────────────────────── */

function PorDefinir({ icon: Icon, label }: { icon: LucideIcon; label: string }): React.ReactElement {
  return (
    <div className="grid h-full min-h-0 place-items-center">
      <div className="text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-xl border border-border bg-card text-brand">
          <Icon className="size-5" />
        </span>
        <p className="mt-3 font-medium text-sm">{label}</p>
        <p className="mt-1 text-muted-foreground text-sm">Contenido por definir.</p>
      </div>
    </div>
  );
}

function SinSeleccion(): React.ReactElement {
  return (
    <div className="grid h-full min-h-0 place-items-center">
      <div className="max-w-xs text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-xl border border-border bg-card text-muted-foreground">
          <MousePointerClick className="size-5" />
        </span>
        <p className="mt-3 font-medium text-sm">Elige una acción</p>
        <p className="mt-1 text-muted-foreground text-sm">
          Pulsa una de las opciones de abajo para ver su información aquí.
        </p>
      </div>
    </div>
  );
}
