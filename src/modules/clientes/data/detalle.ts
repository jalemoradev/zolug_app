import {
  Briefcase,
  Car,
  HeartPulse,
  Home,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";

/**
 * Datos del detalle de cliente, portados de `modules/clients/client_detali.html`.
 *
 * Alcance **exclusivo**: la persona (`clients` + tablas `client_*`). No hay
 * créditos, gestiones, pagos ni acuerdos como datos propios de la ficha — los
 * créditos y los procesos jurídicos solo se **listan** en los dos desplegables
 * de la cabecera.
 *
 * Todo es **muestra (fixture)**. Los números de documento van sin separadores,
 * igual que en el listado: los puntos son formato, no dato.
 */

/* ── la persona ─────────────────────────────────────────────────────────── */

export interface Campo {
  etiqueta: string;
  valor: string;
}

export interface Persona {
  nombre: string;
  iniciales: string;
  tipoDocumento: string;
  documento: string;
  secciones: Array<{ titulo: string; campos: Campo[] }>;
}

export const PERSONA: Persona = {
  documento: "43256789",
  iniciales: "ML",
  nombre: "Marta Lucía Restrepo Ossa",
  secciones: [
    {
      campos: [
        { etiqueta: "Teléfono principal", valor: "310 456 7890" },
        { etiqueta: "Correo", valor: "marta.restrepo@gmail.com" },
      ],
      titulo: "Contacto",
    },
    {
      campos: [
        { etiqueta: "Departamento", valor: "Risaralda" },
        { etiqueta: "Ciudad", valor: "Pereira" },
        { etiqueta: "Barrio/Vereda", valor: "Álamos" },
        { etiqueta: "Dirección", valor: "Cra 12 #34-56" },
        { etiqueta: "Detalle", valor: "" },
      ],
      titulo: "Ubicación",
    },
    {
      campos: [
        { etiqueta: "EPS", valor: "Nueva EPS" },
        { etiqueta: "Régimen", valor: "Contributivo" },
        { etiqueta: "Estado", valor: "Activo" },
      ],
      titulo: "Salud",
    },
    {
      campos: [
        { etiqueta: "Empleador", valor: "Almacén La 14" },
        { etiqueta: "Teléfono", valor: "606 340 0011" },
        { etiqueta: "Salario", valor: "$1.650.000" },
        { etiqueta: "Ciudad", valor: "Pereira" },
        { etiqueta: "Dirección", valor: "Cra 8 #23-40" },
      ],
      titulo: "Trabajo",
    },
  ],
  tipoDocumento: "CC",
};

/* ── los dos desplegables de la cabecera ────────────────────────────────── */

/**
 * Créditos. En el modelo el rol se deriva de `holder_client_id` (Titular) y
 * `codebtor_client_ids` (Codeudor); el valor sale de `balances.total` y el banco
 * de `types_banks`. Los montos y bancos de aquí son placeholder.
 */
export const CREDITOS = [
  { banco: "Bancolombia", rol: "Titular", valor: "$12.450.000" },
  { banco: "Davivienda", rol: "Codeudor", valor: "$3.200.000" },
];

/**
 * Procesos jurídicos. **No está en `modelo-datos.md`**: solo existe `processes`,
 * que es el estado del crédito. Los campos son los que indicó el usuario y la
 * tabla queda pendiente de definir en el modelo.
 */
export const PROCESOS = [{ numero: "No. 2023-00456", rol: "Demandado" }];

/* ── los siete dominios del modal inferior ──────────────────────────────── */

export interface ColumnaDominio {
  /** Clave del campo dentro del registro. */
  k: string;
  etiqueta: string;
  /** Tipo del input del formulario de alta. */
  tipo?: "text" | "tel" | "email";
  /** Cifra: se alinea con numerales tabulares. */
  numerica?: boolean;
  inputMode?: "numeric";
}

export type Registro = Record<string, string | boolean>;

export interface Dominio {
  clave: string;
  titulo: string;
  icon: LucideIcon;
  /** Regla de marcado, que se enseña como subtítulo del modal. */
  pista: string;
  /** Marca de selección única: `null` cuando el dominio no la tiene. */
  marca: { k: string; etiqueta: string } | null;
  /** Booleano por registro (solo teléfonos y correos). */
  uso: { k: string; etiqueta: string } | null;
  columnas: ColumnaDominio[];
  registros: Registro[];
}

export const DOMINIOS: Dominio[] = [
  {
    clave: "telefonos",
    columnas: [
      { etiqueta: "Número", k: "v", tipo: "tel" },
      { etiqueta: "Descripción", k: "d" },
    ],
    icon: Phone,
    marca: { etiqueta: "Principal", k: "es_principal" },
    pista: "Un solo teléfono principal; varios pueden estar en uso.",
    registros: [
      { d: "Celular principal", en_uso: true, es_principal: true, v: "310 456 7890" },
      { d: "Fijo · casa", en_uso: false, es_principal: false, v: "606 335 1122" },
      { d: "Trabajo", en_uso: true, es_principal: false, v: "311 900 4521" },
    ],
    titulo: "Teléfonos",
    uso: { etiqueta: "En uso", k: "en_uso" },
  },
  {
    clave: "correos",
    columnas: [
      { etiqueta: "Correo", k: "v", tipo: "email" },
      { etiqueta: "Descripción", k: "d" },
    ],
    icon: Mail,
    marca: { etiqueta: "Principal", k: "es_principal" },
    pista: "Un solo correo principal; varios pueden estar en uso.",
    registros: [
      { d: "Personal", en_uso: true, es_principal: true, v: "marta.restrepo@gmail.com" },
      { d: "Trabajo", en_uso: true, es_principal: false, v: "mrestrepo@empresa.com.co" },
    ],
    titulo: "Correos",
    uso: { etiqueta: "En uso", k: "en_uso" },
  },
  {
    clave: "residencias",
    columnas: [
      { etiqueta: "Departamento", k: "dept" },
      { etiqueta: "Ciudad", k: "ciudad" },
      { etiqueta: "Barrio/Vereda", k: "barrio" },
      { etiqueta: "Dirección", k: "dir" },
      { etiqueta: "Detalle", k: "detalle" },
    ],
    icon: MapPin,
    marca: { etiqueta: "Actual", k: "es_actual" },
    pista: "Marca cuál es la residencia actual.",
    registros: [
      {
        barrio: "Álamos",
        ciudad: "Pereira",
        dept: "Risaralda",
        detalle: "",
        dir: "Cra 12 #34-56",
        es_actual: true,
      },
      {
        barrio: "Los Naranjos",
        ciudad: "Dosquebradas",
        dept: "Risaralda",
        detalle: "2018–2021",
        dir: "Cll 40 #19-22",
        es_actual: false,
      },
      {
        barrio: "",
        ciudad: "",
        dept: "Exterior",
        detalle: "Madrid, España",
        dir: "",
        es_actual: false,
      },
    ],
    titulo: "Residencias",
    uso: null,
  },
  {
    clave: "trabajos",
    columnas: [
      { etiqueta: "Empleador", k: "empleador" },
      { etiqueta: "Teléfono", k: "telefono", tipo: "tel" },
      { etiqueta: "Ciudad", k: "ciudad" },
      { etiqueta: "Dirección", k: "dir" },
      { etiqueta: "Salario", inputMode: "numeric", k: "salario", numerica: true },
    ],
    icon: Briefcase,
    marca: { etiqueta: "Activo", k: "es_activo" },
    pista: "Marca cuál es el trabajo activo.",
    registros: [
      {
        ciudad: "Pereira",
        dir: "Cra 8 #23-40",
        empleador: "Almacén La 14",
        es_activo: true,
        salario: "$1.650.000",
        telefono: "606 340 0011",
      },
      {
        ciudad: "Pereira",
        dir: "Av 30 de Agosto",
        empleador: "Confecciones Omega",
        es_activo: false,
        salario: "$1.300.000",
        telefono: "606 322 9911",
      },
    ],
    titulo: "Trabajos",
    uso: null,
  },
  {
    clave: "salud",
    columnas: [
      { etiqueta: "EPS", k: "entidad" },
      { etiqueta: "Régimen", k: "regimen" },
      { etiqueta: "Estado", k: "estado" },
    ],
    icon: HeartPulse,
    marca: { etiqueta: "Vigente", k: "es_vigente" },
    pista: "Marca cuál es la EPS vigente.",
    registros: [
      { entidad: "Nueva EPS", es_vigente: true, estado: "Activo", regimen: "Contributivo" },
      { entidad: "SURA EPS", es_vigente: false, estado: "Inactivo", regimen: "Contributivo" },
    ],
    titulo: "Salud (EPS)",
    uso: null,
  },
  {
    clave: "vehiculos",
    columnas: [
      { etiqueta: "Tipo", k: "tipo" },
      { etiqueta: "Marca", k: "marca" },
      { etiqueta: "Modelo", k: "modelo" },
      { etiqueta: "Placa", k: "placa" },
      { etiqueta: "Descripción", k: "desc" },
    ],
    icon: Car,
    marca: null,
    pista: "Registra los vehículos del cliente.",
    registros: [
      { desc: "Color negro", marca: "Yamaha", modelo: "FZ 2.0", placa: "WXY12C", tipo: "Motocicleta" },
      { desc: "", marca: "Chevrolet", modelo: "Spark GT", placa: "KLM88D", tipo: "Automóvil" },
    ],
    titulo: "Vehículos",
    uso: null,
  },
  {
    clave: "propiedades",
    columnas: [
      { etiqueta: "Tipo", k: "tipo" },
      { etiqueta: "Departamento", k: "dept" },
      { etiqueta: "Ciudad", k: "ciudad" },
      { etiqueta: "Barrio/Vereda", k: "barrio" },
      { etiqueta: "Dirección", k: "dir" },
      { etiqueta: "Descripción", k: "desc" },
    ],
    icon: Home,
    marca: null,
    pista: "Registra las propiedades del cliente.",
    registros: [
      {
        barrio: "Álamos",
        ciudad: "Pereira",
        dept: "Risaralda",
        desc: "Vivienda familiar",
        dir: "Cra 12 #34-56",
        tipo: "Casa",
      },
    ],
    titulo: "Propiedades",
    uso: null,
  },
];

/** Dominios que se muestran como colección en la sección «Bienes». */
export const BIENES = ["vehiculos", "propiedades"];

export function dominioPorClave(clave: string): Dominio | undefined {
  return DOMINIOS.find((d) => d.clave === clave);
}
