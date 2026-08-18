/**
 * Datos y lógica de lista del módulo de clientes.
 *
 * Los 20 registros son **muestra (fixture)** del prototipo, portados uno a uno
 * de `modules/clients/clients.html`. Las cuatro columnas son las pedidas y
 * nada más: tipo de documento, número, nombre y teléfono principal. En el
 * modelo real las tres primeras son campos directos de `clients`; el teléfono
 * es un join de `client_phones` (el que tiene `is_primary`).
 */

export type TipoDocumento = "CC" | "CE" | "PA";

export interface Cliente {
  /** Tipo de documento. */
  dt: TipoDocumento;
  /**
   * Número de documento, sin separadores. Los puntos son formato de
   * presentación, no parte del dato: en la tabla `clients` el número va limpio.
   */
  dn: string;
  nombre: string;
  /** Teléfono principal. */
  telefono: string;
}

export const CLIENTES: Cliente[] = [
  { dn: "43256789", dt: "CC", nombre: "Marta Lucía Restrepo Ossa", telefono: "310 456 7890" },
  { dn: "71234567", dt: "CC", nombre: "Carlos Andrés Mejía Vélez", telefono: "300 123 4567" },
  { dn: "24876543", dt: "CC", nombre: "Luz Dary Ospina Cardona", telefono: "312 998 7766" },
  { dn: "345221", dt: "CE", nombre: "Sandra Milena Cardona Ruiz", telefono: "318 002 3344" },
  { dn: "98765432", dt: "CC", nombre: "Jorge Iván Betancur Ríos", telefono: "315 445 2211" },
  { dn: "52119884", dt: "CC", nombre: "Diana Marcela Ríos Gómez", telefono: "320 776 5544" },
  { dn: "X1234567", dt: "PA", nombre: "Héctor Fabio Loaiza Muñoz", telefono: "311 234 9090" },
  { dn: "16884077", dt: "CC", nombre: "Óscar Eduardo Marín Salazar", telefono: "301 556 8899" },
  { dn: "12345678", dt: "CC", nombre: "Ana María Gómez Restrepo", telefono: "300 111 2233" },
  { dn: "79456123", dt: "CC", nombre: "Julián Ospina Ramírez", telefono: "311 222 3344" },
  { dn: "998112", dt: "CE", nombre: "Paola Andrea Ruiz León", telefono: "320 333 4455" },
  { dn: "43998221", dt: "CC", nombre: "Gloria Stella Mesa Álzate", telefono: "315 444 5566" },
  { dn: "10223998", dt: "CC", nombre: "Fernando Quintero Álvarez", telefono: "301 555 6677" },
  { dn: "C0987654", dt: "PA", nombre: "Mónica Liliana Vargas Peña", telefono: "318 666 7788" },
  { dn: "66112554", dt: "CC", nombre: "Andrés Felipe Cano Muñoz", telefono: "312 777 8899" },
  { dn: "24665331", dt: "CC", nombre: "Beatriz Elena Duque Ríos", telefono: "300 888 9900" },
  { dn: "71998442", dt: "CC", nombre: "Ricardo León Zapata Mora", telefono: "319 999 0011" },
  { dn: "552339", dt: "CE", nombre: "Camilo Ernesto Salas Bedoya", telefono: "316 121 2323" },
  { dn: "52667881", dt: "CC", nombre: "Yolanda Patricia Cifuentes", telefono: "314 343 4545" },
  { dn: "16223774", dt: "CC", nombre: "Sebastián Arango Villa", telefono: "302 565 6767" },
];

/** Tipos de documento, en la forma `{ label, value }` que consume el Select. */
export const TIPOS_DOCUMENTO: Array<{ value: TipoDocumento; label: string }> = [
  { label: "CC · Cédula de ciudadanía", value: "CC" },
  { label: "CE · Cédula de extranjería", value: "CE" },
  { label: "PA · Pasaporte", value: "PA" },
];

/** Campo por el que busca el desplegable del buscador. */
export type Campo = "nombre" | "dn" | "telefono";

/** Forma `{ label, value }` porque es la que consume el `Select` de coss ui. */
export const CAMPOS: Array<{ value: Campo; label: string }> = [
  { label: "Nombre", value: "nombre" },
  { label: "Cédula", value: "dn" },
  { label: "Teléfono", value: "telefono" },
];

export const FILAS_POR_PAGINA = [8, 25, 50];

export const OPCIONES_FILAS = FILAS_POR_PAGINA.map((n) => ({
  label: String(n),
  value: String(n),
}));

/** Minúsculas y sin tildes, para que «Muñoz» encuentre «munoz». */
function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Solo los dígitos: «43.256.789» y «43256789» son la misma cédula. */
function digitos(s: string): string {
  return s.replace(/\D/g, "");
}

/**
 * Filtra por el campo elegido. En nombre compara texto normalizado; en cédula y
 * teléfono compara además solo dígitos, para que puntos y espacios no estorben.
 */
export function filtrar(lista: Cliente[], campo: Campo, consulta: string): Cliente[] {
  const q = consulta.trim();
  if (!q) return lista;

  if (campo === "nombre") {
    return lista.filter((c) => normalizar(c.nombre).includes(normalizar(q)));
  }

  return lista.filter(
    (c) => digitos(c[campo]).includes(digitos(q)) || normalizar(c[campo]).includes(normalizar(q)),
  );
}

/**
 * Ventana de páginas del paginador. Hasta 7 se muestran todas; a partir de ahí
 * colapsa con elipsis mostrando siempre la primera y la última:
 * `1 … 4 5 6 … 20`.
 */
export function ventanaPaginas(actual: number, paginas: number): Array<number | "…"> {
  if (paginas <= 7) return Array.from({ length: paginas }, (_, i) => i + 1);

  const salida: Array<number | "…"> = [1];
  if (actual > 4) salida.push("…");

  for (let i = Math.max(2, actual - 1); i <= Math.min(paginas - 1, actual + 1); i++) {
    salida.push(i);
  }

  if (actual < paginas - 3) salida.push("…");
  salida.push(paginas);
  return salida;
}
