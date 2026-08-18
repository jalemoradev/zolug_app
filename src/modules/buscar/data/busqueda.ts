import type { BadgeProps } from "@/components/ui/badge";

/**
 * Datos y lógica de la búsqueda transversal.
 *
 * La búsqueda es sobre **créditos**: se elige un campo (documento, nombre u
 * operación) y se encuentran los créditos ligados a esa persona —como titular o
 * codeudor— o el crédito de esa operación. En el modelo real el rol se deriva de
 * `credits.holder_client_id` (Titular) y `credits.codebtor_client_ids`
 * (Codeudor); la operación es la columna generada `credit_number ⧺ bank_code`;
 * el saldo sale de `balances.total`, el banco de `types_banks` y el estado de
 * `processes` (la tipificación vigente).
 *
 * Todo es **muestra (fixture)**. Los números de documento y de operación van sin
 * separadores: los puntos son formato de presentación, no parte del dato.
 */

/* ── modelo ──────────────────────────────────────────────────────────────── */

export type TipoDocumento = "CC" | "CE" | "PA";

/** El rol de una persona frente a un crédito. Es lo que la búsqueda resalta. */
export type Rol = "Titular" | "Codeudor";

/** Una parte del crédito: la persona y su documento, para poder navegar a ella. */
export interface Parte {
  dt: TipoDocumento;
  /** Número de documento, sin separadores. */
  dn: string;
  nombre: string;
}

/** Tipificación vigente del crédito. Lista provisional hasta definir el catálogo. */
export type EstadoCredito =
  | "Al día"
  | "Acuerdo de pago"
  | "Promesa de pago"
  | "En gestión"
  | "Sin contacto"
  | "Jurídico";

export interface Credito {
  /** Identificador estable de la fila; no se muestra. */
  id: string;
  /** Número de operación, sin separadores. Es la llave de negocio del crédito. */
  operacion: string;
  banco: string;
  titular: Parte;
  codeudores: Parte[];
  /** Saldo total, ya formateado para presentación. */
  saldo: string;
  estado: EstadoCredito;
}

/* ── datos de muestra ────────────────────────────────────────────────────── */

/*
 * Diez créditos entrelazados a propósito: Marta Lucía (43256789) es titular de
 * uno y codeudora de otros dos, para que buscarla por documento o nombre traiga
 * varios créditos con roles distintos. Coincide con la ficha del cliente:
 * Titular en Bancolombia ($12.450.000) y Codeudora en Davivienda ($3.200.000).
 */

const MARTA: Parte = { dn: "43256789", dt: "CC", nombre: "Marta Lucía Restrepo Ossa" };
const CARLOS: Parte = { dn: "71234567", dt: "CC", nombre: "Carlos Andrés Mejía Vélez" };
const LUZ: Parte = { dn: "24876543", dt: "CC", nombre: "Luz Dary Ospina Cardona" };
const JORGE: Parte = { dn: "98765432", dt: "CC", nombre: "Jorge Iván Betancur Ríos" };
const DIANA: Parte = { dn: "52119884", dt: "CC", nombre: "Diana Marcela Ríos Gómez" };
const OSCAR: Parte = { dn: "16884077", dt: "CC", nombre: "Óscar Eduardo Marín Salazar" };
const ANA: Parte = { dn: "12345678", dt: "CC", nombre: "Ana María Gómez Restrepo" };
const JULIAN: Parte = { dn: "79456123", dt: "CC", nombre: "Julián Ospina Ramírez" };
const GLORIA: Parte = { dn: "43998221", dt: "CC", nombre: "Gloria Stella Mesa Álzate" };
const FERNANDO: Parte = { dn: "10223998", dt: "CC", nombre: "Fernando Quintero Álvarez" };

export const CREDITOS: Credito[] = [
  {
    banco: "Bancolombia",
    codeudores: [CARLOS],
    estado: "Acuerdo de pago",
    id: "cr-01",
    operacion: "45070210001",
    saldo: "$12.450.000",
    titular: MARTA,
  },
  {
    banco: "Davivienda",
    codeudores: [MARTA],
    estado: "Al día",
    id: "cr-02",
    operacion: "88120450014",
    saldo: "$3.200.000",
    titular: JORGE,
  },
  {
    banco: "BBVA",
    codeudores: [],
    estado: "En gestión",
    id: "cr-03",
    operacion: "31450980022",
    saldo: "$8.900.000",
    titular: CARLOS,
  },
  {
    banco: "Banco de Bogotá",
    codeudores: [DIANA],
    estado: "Sin contacto",
    id: "cr-04",
    operacion: "70023110045",
    saldo: "$5.400.000",
    titular: LUZ,
  },
  {
    banco: "Banco Popular",
    codeudores: [],
    estado: "Promesa de pago",
    id: "cr-05",
    operacion: "12998450063",
    saldo: "$2.100.000",
    titular: ANA,
  },
  {
    banco: "Bancolombia",
    codeudores: [LUZ],
    estado: "Jurídico",
    id: "cr-06",
    operacion: "45087720071",
    saldo: "$15.750.000",
    titular: DIANA,
  },
  {
    banco: "Davivienda",
    codeudores: [],
    estado: "Al día",
    id: "cr-07",
    operacion: "88123390088",
    saldo: "$980.000",
    titular: OSCAR,
  },
  {
    banco: "BBVA",
    codeudores: [MARTA],
    estado: "En gestión",
    id: "cr-08",
    operacion: "31459980096",
    saldo: "$6.300.000",
    titular: JULIAN,
  },
  {
    banco: "Banco de Bogotá",
    codeudores: [FERNANDO],
    estado: "Acuerdo de pago",
    id: "cr-09",
    operacion: "70029980102",
    saldo: "$4.750.000",
    titular: GLORIA,
  },
  {
    banco: "Banco Popular",
    codeudores: [],
    estado: "Sin contacto",
    id: "cr-10",
    operacion: "12990230119",
    saldo: "$1.550.000",
    titular: FERNANDO,
  },
];

/* ── selector de campo ───────────────────────────────────────────────────── */

/** Campo por el que busca el desplegable de la cabecera. */
export type Campo = "dn" | "nombre" | "operacion";

/** Forma `{ label, value }`, que es la que consume el `Select` de coss ui. */
export const CAMPOS: Array<{ value: Campo; label: string }> = [
  { label: "Documento", value: "dn" },
  { label: "Nombre", value: "nombre" },
  { label: "Operación", value: "operacion" },
];

/** Marcador de posición del campo de texto según el campo elegido. */
export const PLACEHOLDER: Record<Campo, string> = {
  dn: "Número de documento…",
  nombre: "Nombre del cliente…",
  operacion: "Número de operación…",
};

/* ── estado → color del badge ────────────────────────────────────────────── */

type Variante = NonNullable<BadgeProps["variant"]>;

/** Color de cada tipificación: verde al día, rojo jurídico, ámbar en riesgo. */
export const VARIANTE_ESTADO: Record<EstadoCredito, Variante> = {
  "Acuerdo de pago": "info",
  "Al día": "success",
  "En gestión": "secondary",
  Jurídico: "error",
  "Promesa de pago": "warning",
  "Sin contacto": "outline",
};

/** Color del rol del buscado: el titular pesa más que el codeudor. */
export const VARIANTE_ROL: Record<Rol, Variante> = {
  Codeudor: "outline",
  Titular: "secondary",
};

/* ── búsqueda ────────────────────────────────────────────────────────────── */

/**
 * Un crédito encontrado y, cuando la búsqueda fue por persona, el rol con que
 * esa persona figura en él. En la búsqueda por operación no hay persona, así que
 * `rol` es `null`.
 */
export interface Resultado {
  credito: Credito;
  rol: Rol | null;
}

/** Minúsculas y sin tildes, para que «Mejía» encuentre «mejia». */
function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/** Solo los dígitos: «43.256.789» y «43256789» son el mismo documento. */
function digitos(s: string): string {
  return s.replace(/\D/g, "");
}

/** ¿La parte coincide con la consulta, por documento (dígitos) o por nombre? */
function coincide(parte: Parte, campo: "dn" | "nombre", q: string): boolean {
  if (campo === "dn") return digitos(parte.dn).includes(digitos(q));
  return normalizar(parte.nombre).includes(normalizar(q));
}

/**
 * Busca créditos por el campo elegido.
 *
 * - **Operación:** compara dígitos contra `operacion`; devuelve el crédito sin rol.
 * - **Documento / Nombre:** encuentra a la persona dentro del crédito y resuelve
 *   su rol —titular primero, luego codeudor—. Un crédito aparece una sola vez,
 *   con el rol de mayor peso con que la persona figure en él.
 *
 * La consulta vacía no devuelve nada: la búsqueda es una acción, no un listado.
 */
export function buscar(creditos: Credito[], campo: Campo, consulta: string): Resultado[] {
  const q = consulta.trim();
  if (!q) return [];

  if (campo === "operacion") {
    const d = digitos(q);
    if (!d) return [];
    return creditos.filter((c) => c.operacion.includes(d)).map((credito) => ({ credito, rol: null }));
  }

  const resultados: Resultado[] = [];
  for (const credito of creditos) {
    if (coincide(credito.titular, campo, q)) {
      resultados.push({ credito, rol: "Titular" });
    } else if (credito.codeudores.some((p) => coincide(p, campo, q))) {
      resultados.push({ credito, rol: "Codeudor" });
    }
  }
  return resultados;
}
