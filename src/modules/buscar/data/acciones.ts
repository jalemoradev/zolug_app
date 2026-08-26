import {
  BriefcaseBusiness,
  DollarSign,
  Handshake,
  HeartPulse,
  House,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  SquarePen,
  Tags,
  type LucideIcon,
} from "lucide-react";

/**
 * Las acciones del footer del crédito. Al pulsar una, queda seleccionada y su
 * contenido se muestra en el panel de la derecha.
 *
 * Del modelo real (`managements`): toda gestión de contacto se hace CONTRA una
 * persona concreta del crédito (rol titular/codeudor + client_id). Por eso las
 * acciones de contacto (llamar/mensaje/correo) están ligadas a la persona
 * seleccionada en el panel izquierdo; nota/pago/recordatorio son del crédito.
 *
 * `zona` reparte las acciones por eje: las de la PERSONA (titular/codeudor) van
 * fijas en el header del panel derecho; las del CRÉDITO, en el footer.
 */

export type AccionKey =
  | "llamar"
  | "mensaje"
  | "correo"
  | "nota"
  | "pago"
  | "recordatorio"
  | "propiedades"
  | "residencias"
  | "eps"
  | "trabajo"
  | "estado";

/** Eje de la acción: cuelga de una persona del crédito, o del crédito mismo. */
export type ZonaAccion = "persona" | "credito";

export interface Accion {
  key: AccionKey;
  label: string;
  icon: LucideIcon;
  zona: ZonaAccion;
}

export const ACCIONES: Accion[] = [
  { icon: Phone, key: "llamar", label: "Llamar", zona: "persona" },
  { icon: MessageSquare, key: "mensaje", label: "Mensaje", zona: "persona" },
  { icon: Mail, key: "correo", label: "Correo", zona: "persona" },
  { icon: House, key: "propiedades", label: "Propiedades", zona: "persona" },
  { icon: MapPin, key: "residencias", label: "Residencias", zona: "persona" },
  { icon: HeartPulse, key: "eps", label: "EPS", zona: "persona" },
  { icon: BriefcaseBusiness, key: "trabajo", label: "Trabajo", zona: "persona" },
  { icon: SquarePen, key: "nota", label: "Nota", zona: "credito" },
  { icon: DollarSign, key: "pago", label: "Pago", zona: "credito" },
  /* Handshake (trato cerrado) y no campana: la campana es de las alertas. */
  { icon: Handshake, key: "recordatorio", label: "Recordatorio", zona: "credito" },
  { icon: Tags, key: "estado", label: "Cambiar estado", zona: "credito" },
];

/** Acciones de la persona activa (van en el header del panel derecho). */
export const ACCIONES_PERSONA: Accion[] = ACCIONES.filter((a) => a.zona === "persona");

/** Acciones del crédito (van en el footer, junto a los saldos). */
export const ACCIONES_CREDITO: Accion[] = ACCIONES.filter((a) => a.zona === "credito");

/* ── persona activa ──────────────────────────────────────────────────────── */

/**
 * La persona contra la que se gestiona, derivada de la vista del panel
 * izquierdo. Es el rol que `managements` exige registrar en cada gestión.
 */
export interface PersonaContacto {
  rol: "Titular" | "Codeudor";
  nombre: string;
}

/* ── teléfonos (muestra — espejo de `client_phones`) ─────────────────────── */

/**
 * Teléfono de la persona. Flags del modelo real: `is_primary` (uno solo debería
 * serlo) e `in_use` (varios pueden estar en uso). El código y el tipo son
 * presentación del mockup; en BD el detalle vive en `description`.
 */
export interface Telefono {
  numero: string;
  codigo: string;
  tipo: string;
  esPrincipal: boolean;
  enUso: boolean;
  descripcion: string;
}

const TELEFONOS_TITULAR: Telefono[] = [
  { codigo: "123456", descripcion: "Marcela Reyes", enUso: true, esPrincipal: true, numero: "314 567 8970", tipo: "Móvil" },
  { codigo: "123457", descripcion: "Casa familiar", enUso: false, esPrincipal: false, numero: "313 220 1145", tipo: "Fijo" },
  { codigo: "123458", descripcion: "Trabajo", enUso: true, esPrincipal: false, numero: "310 900 4521", tipo: "Móvil" },
  { codigo: "123459", descripcion: "Referencia", enUso: false, esPrincipal: false, numero: "312 118 7742", tipo: "Móvil" },
  { codigo: "123460", descripcion: "Antiguo", enUso: false, esPrincipal: false, numero: "301 556 8899", tipo: "Fijo" },
];

const TELEFONOS_CODEUDOR: Telefono[] = [
  { codigo: "223451", descripcion: "Personal", enUso: true, esPrincipal: true, numero: "300 123 4567", tipo: "Móvil" },
  { codigo: "223452", descripcion: "Oficina", enUso: true, esPrincipal: false, numero: "606 340 0011", tipo: "Fijo" },
];

/** Teléfonos de la persona activa. */
export function telefonosDe(rol: PersonaContacto["rol"]): Telefono[] {
  return rol === "Codeudor" ? TELEFONOS_CODEUDOR : TELEFONOS_TITULAR;
}

/* ── correos (muestra — espejo de `client_emails`) ───────────────────────── */

export interface Correo {
  email: string;
  descripcion: string;
  esPrincipal: boolean;
  enUso: boolean;
}

const CORREOS_TITULAR: Correo[] = [
  { descripcion: "Personal", email: "marta.restrepo@gmail.com", enUso: true, esPrincipal: true },
  { descripcion: "Trabajo", email: "mrestrepo@empresa.com.co", enUso: true, esPrincipal: false },
  { descripcion: "Antiguo", email: "martica79@hotmail.com", enUso: false, esPrincipal: false },
];

const CORREOS_CODEUDOR: Correo[] = [
  { descripcion: "Personal", email: "carlos.mejia@gmail.com", enUso: true, esPrincipal: true },
];

/** Correos de la persona activa. */
export function correosDe(rol: PersonaContacto["rol"]): Correo[] {
  return rol === "Codeudor" ? CORREOS_CODEUDOR : CORREOS_TITULAR;
}

/** Tipos de teléfono, en la forma `{ label, value }` que consume el Select. */
export const TIPOS_TELEFONO: Array<{ value: string; label: string }> = [
  { label: "Móvil", value: "movil" },
  { label: "Fijo", value: "fijo" },
  { label: "Trabajo", value: "trabajo" },
];
