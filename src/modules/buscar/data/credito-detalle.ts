import type { Credito } from "@/modules/buscar/data/busqueda";

/**
 * Ficha del crédito: los campos de «Información del crédito», portados uno a uno
 * del mockup. Todo es **muestra (fixture)**. En el modelo real la operación, el
 * banco y el estado son campos del crédito; el resto (dependencia, campaña,
 * cartera, decil, asignado) sale del sistema de cartera y queda por definir.
 */

export interface CampoCredito {
  etiqueta: string;
  valor: string;
  /** Número, fecha o código: se alinea con numerales tabulares. */
  numerica?: boolean;
}

/** Los once campos del mockup, en su orden. */
const BASE: CampoCredito[] = [
  { etiqueta: "Operación", numerica: true, valor: "25554565456" },
  { etiqueta: "Banco", valor: "BBVA (2040)" },
  /* Del modelo real: `balances` (capital, total) — central en cobranza. */
  { etiqueta: "Saldo total", numerica: true, valor: "$12.450.000" },
  { etiqueta: "Saldo capital", numerica: true, valor: "$9.870.000" },
  { etiqueta: "F. Vencimiento", numerica: true, valor: "2024-12-09" },
  { etiqueta: "F. Ingreso", numerica: true, valor: "2024-12-09" },
  { etiqueta: "Estado", valor: "RENUENTE" },
  { etiqueta: "Sub estado", valor: "Timbra / No contesta" },
  /* Del modelo real: `credits.branch` + `credits.dependency`. */
  { etiqueta: "Sucursal", valor: "Medellín Centro" },
  { etiqueta: "Dependencia", valor: "Costa" },
  { etiqueta: "Campaña", valor: "CARTERAS EXTERNAS 8 9 10 (50%)" },
  { etiqueta: "Cartera", valor: "1 Cartera Jul 2022" },
  { etiqueta: "Decil", numerica: true, valor: "10" },
  { etiqueta: "Asignado a", valor: "ANDREA.PUENTES" },
];

/**
 * Filas de la ficha. Cuando se entra desde la búsqueda con un crédito, se
 * sobreescriben operación, banco y estado con los suyos para que la ficha
 * corresponda al que se abrió; el resto sigue siendo muestra.
 */
export function infoCredito(credito?: Credito): CampoCredito[] {
  if (!credito) return BASE;
  return BASE.map((c) => {
    if (c.etiqueta === "Operación") return { ...c, valor: credito.operacion };
    if (c.etiqueta === "Banco") return { ...c, valor: credito.banco };
    if (c.etiqueta === "Saldo total") return { ...c, valor: credito.saldo };
    if (c.etiqueta === "Estado") return { ...c, valor: credito.estado };
    return c;
  });
}

/** Nombres largos de los tipos de documento, para la ficha de la persona. */
const TIPO_DOCUMENTO: Record<string, string> = {
  CC: "Cédula de ciudadanía",
  CE: "Cédula de extranjería",
  PA: "Pasaporte",
};

/**
 * Ficha del titular del crédito. El nombre y el documento salen del crédito; el
 * contacto es muestra hasta que existan los campos reales de la persona.
 */
export function infoTitular(credito?: Credito): CampoCredito[] {
  const t = credito?.titular;
  return [
    { etiqueta: "Nombre", valor: t?.nombre ?? "Marta Lucía Restrepo Ossa" },
    { etiqueta: "Tipo de documento", valor: TIPO_DOCUMENTO[t?.dt ?? "CC"] ?? "Cédula de ciudadanía" },
    { etiqueta: "Documento", numerica: true, valor: t?.dn ?? "43256789" },
    { etiqueta: "Teléfono", numerica: true, valor: "314 567 8970" },
    { etiqueta: "Correo", valor: "marta.restrepo@gmail.com" },
    { etiqueta: "Ciudad", valor: "Pereira" },
  ];
}

/** Un codeudor con su ficha de campos. */
export interface Codeudor {
  nombre: string;
  filas: CampoCredito[];
}

/** Teléfonos de muestra para los codeudores, en orden. */
const TELEFONOS_CODEUDOR = ["313 220 1145", "310 900 4521", "312 118 7742"];

/**
 * Codeudores del crédito. Cuando se entra desde la búsqueda, salen de
 * `credito.codeudores`; sin crédito (carga directa) se muestra una muestra para
 * poder ver la vista. Un crédito puede no tener codeudores: la lista queda vacía
 * y la vista lo dice.
 */
export function codeudoresDe(credito?: Credito): Codeudor[] {
  const fila = (nombre: string, dt: string, dn: string, i: number): Codeudor => ({
    filas: [
      { etiqueta: "Tipo de documento", valor: TIPO_DOCUMENTO[dt] ?? "Cédula de ciudadanía" },
      { etiqueta: "Documento", numerica: true, valor: dn },
      {
        etiqueta: "Teléfono",
        numerica: true,
        valor: TELEFONOS_CODEUDOR[i % TELEFONOS_CODEUDOR.length],
      },
    ],
    nombre,
  });

  if (!credito) return [fila("Carlos Andrés Mejía Vélez", "CC", "71234567", 0)];
  return credito.codeudores.map((c, i) => fila(c.nombre, c.dt, c.dn, i));
}
