import type { PersonaContacto } from "@/modules/buscar/data/acciones";

/**
 * Situación de la persona activa: propiedades, salud y trabajo. Como los
 * teléfonos y correos, estos registros pertenecen a UNA persona (client_id),
 * no al crédito: espejo de `client_properties`, `client_health` (del ER; aún
 * sin migrar en BD) y `client_jobs`.
 */

/* ── propiedades (muestra — espejo de `client_properties`) ───────────────── */

/**
 * El tipo viene del catálogo `types_properties` (label); la ubicación son las
 * FKs department_id/city_id resueltas a sus nombres.
 */
export interface Propiedad {
  tipo: string;
  direccion: string;
  barrio: string;
  ciudad: string;
  departamento: string;
  descripcion: string;
}

const PROPIEDADES_TITULAR: Propiedad[] = [
  {
    barrio: "Laureles",
    ciudad: "Medellín",
    departamento: "Antioquia",
    descripcion: "Apartamento propio donde reside, sin hipoteca.",
    direccion: "Cra 76 # 33-21, apto 502",
    tipo: "Apartamento",
  },
  {
    barrio: "Vereda La Clara",
    ciudad: "Amagá",
    departamento: "Antioquia",
    descripcion: "Lote heredado, compartido con dos hermanos.",
    direccion: "Parcela 14, km 3 vía Amagá",
    tipo: "Lote",
  },
];

const PROPIEDADES_CODEUDOR: Propiedad[] = [
  {
    barrio: "Belén Rosales",
    ciudad: "Medellín",
    departamento: "Antioquia",
    descripcion: "Casa familiar, figura como único propietario.",
    direccion: "Cll 30A # 78-15",
    tipo: "Casa",
  },
];

/** Propiedades de la persona activa. */
export function propiedadesDe(rol: PersonaContacto["rol"]): Propiedad[] {
  return rol === "Codeudor" ? PROPIEDADES_CODEUDOR : PROPIEDADES_TITULAR;
}

/* ── salud (muestra — espejo de `clients.health_*`) ──────────────────────── */

/**
 * Afiliación en salud de la persona. En la BD son tres columnas de `clients`
 * (health_entity/regime/status): UNA sola afiliación por persona, sin
 * histórico — registrar otra sobrescribe la anterior. Se decidió mantener
 * este modelo simplificado en lugar del `client_health` del ER.
 */
export interface AfiliacionSalud {
  entidad: string;
  regimen: "Contributivo" | "Subsidiado";
  estado: "Activa" | "Suspendida" | "Retirada";
}

const SALUD_TITULAR: AfiliacionSalud = {
  entidad: "EPS Sura",
  estado: "Activa",
  regimen: "Contributivo",
};

/**
 * Afiliación de la persona activa; null si no tiene registrada (las columnas
 * son nullable). El codeudor de muestra no tiene, para ver el estado vacío.
 */
export function saludDe(rol: PersonaContacto["rol"]): AfiliacionSalud | null {
  return rol === "Codeudor" ? null : SALUD_TITULAR;
}

/* ── trabajo (muestra — espejo de `client_jobs`) ─────────────────────────── */

export interface Trabajo {
  empresa: string;
  telefonoEmpresa: string;
  salario: string;
  direccion: string;
  barrio: string;
  ciudad: string;
  departamento: string;
  esActivo: boolean;
}

const TRABAJOS_TITULAR: Trabajo[] = [
  {
    barrio: "El Poblado",
    ciudad: "Medellín",
    departamento: "Antioquia",
    direccion: "Cra 43A # 1-50, torre 2 of 304",
    empresa: "Distribuidora Antioquia S.A.S.",
    esActivo: true,
    salario: "$2.450.000",
    telefonoEmpresa: "604 444 1020",
  },
  {
    barrio: "Guayabal",
    ciudad: "Medellín",
    departamento: "Antioquia",
    direccion: "Cll 10 # 52-38",
    empresa: "Almacenes La Rebaja",
    esActivo: false,
    salario: "$1.600.000",
    telefonoEmpresa: "604 361 8890",
  },
];

const TRABAJOS_CODEUDOR: Trabajo[] = [
  {
    barrio: "Centro",
    ciudad: "Itagüí",
    departamento: "Antioquia",
    direccion: "Cra 50 # 51-24, local 8",
    empresa: "Ferretería El Tornillo",
    esActivo: true,
    salario: "$1.950.000",
    telefonoEmpresa: "604 277 3345",
  },
];

/** Trabajos de la persona activa, el vigente primero. */
export function trabajosDe(rol: PersonaContacto["rol"]): Trabajo[] {
  return rol === "Codeudor" ? TRABAJOS_CODEUDOR : TRABAJOS_TITULAR;
}
