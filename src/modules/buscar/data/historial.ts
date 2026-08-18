/**
 * Historiales del crédito, para los paneles de Nota, Pago y Recordatorio.
 * Espejo del modelo real: `managements` (gestiones), `payments` (pagos) y
 * `agreements` + `agreement_installments` (acuerdo de pago con cuotas).
 * Todo es **muestra (fixture)**; las fechas van como en BD (YYYY-MM-DD).
 */

/* ── gestiones (`managements`) ───────────────────────────────────────────── */

/** Tipo de gestión — catálogo `types_management_types` (lista provisional). */
export type TipoGestion = "Llamada" | "Mensaje" | "Correo" | "Nota";

export interface Gestion {
  fecha: string;
  tipo: TipoGestion;
  /** Rol contactado — `types_management_roles`. Una nota puede no tener. */
  rol: "Titular" | "Codeudor" | null;
  /** Teléfono o correo usado, si aplica. */
  contacto: string | null;
  texto: string;
  asesor: string;
  /** `is_automated`: la puso el sistema, no un asesor. */
  automatica: boolean;
}

export const GESTIONES: Gestion[] = [
  {
    asesor: "ANDREA.PUENTES",
    automatica: false,
    contacto: "314 567 8970",
    fecha: "2026-08-14",
    rol: "Titular",
    texto: "Timbra y no contesta. Se intentó dos veces en la mañana.",
    tipo: "Llamada",
  },
  {
    asesor: "SISTEMA",
    automatica: true,
    contacto: "314 567 8970",
    fecha: "2026-08-12",
    rol: "Titular",
    texto: "Envío automático de recordatorio de acuerdo (cuota 2 próxima a vencer).",
    tipo: "Mensaje",
  },
  {
    asesor: "ANDREA.PUENTES",
    automatica: false,
    contacto: null,
    fecha: "2026-08-08",
    rol: null,
    texto: "El cliente indicó que consigna la próxima quincena; dejar en seguimiento.",
    tipo: "Nota",
  },
  {
    asesor: "ANDREA.PUENTES",
    automatica: false,
    contacto: "carlos.mejia@gmail.com",
    fecha: "2026-08-05",
    rol: "Codeudor",
    texto: "Se notificó al codeudor el estado del crédito y el acuerdo vigente.",
    tipo: "Correo",
  },
];

/* ── pagos (`payments`) ──────────────────────────────────────────────────── */

export interface Pago {
  fecha: string;
  monto: string;
  asesor: string;
}

export const PAGOS: Pago[] = [
  { asesor: "ANDREA.PUENTES", fecha: "2026-08-01", monto: "$650.000" },
  { asesor: "ANDREA.PUENTES", fecha: "2026-07-01", monto: "$650.000" },
  { asesor: "JULIAN.TORRES", fecha: "2026-06-03", monto: "$400.000" },
];

/* ── acuerdo de pago (`agreements` + `agreement_installments`) ───────────── */

/** Estado de cuota — catálogo `types_agreement_statuses` (lista provisional). */
export type EstadoCuota = "Pagada" | "Pendiente" | "Vencida";

export interface Cuota {
  numero: number;
  vence: string;
  monto: string;
  estado: EstadoCuota;
}

export interface Acuerdo {
  total: string;
  meses: number;
  diaPago: number;
  estado: "Vigente" | "Incumplido" | "Cerrado";
  pactadoCon: "Titular" | "Codeudor";
  asesor: string;
  cuotas: Cuota[];
}

export const ACUERDO: Acuerdo = {
  asesor: "ANDREA.PUENTES",
  cuotas: [
    { estado: "Pagada", monto: "$650.000", numero: 1, vence: "2026-07-01" },
    { estado: "Pagada", monto: "$650.000", numero: 2, vence: "2026-08-01" },
    { estado: "Pendiente", monto: "$650.000", numero: 3, vence: "2026-09-01" },
    { estado: "Pendiente", monto: "$650.000", numero: 4, vence: "2026-10-01" },
  ],
  diaPago: 1,
  estado: "Vigente",
  meses: 4,
  pactadoCon: "Titular",
  total: "$2.600.000",
};
