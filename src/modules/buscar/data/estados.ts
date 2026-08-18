/**
 * Catálogo de estados y subestados del crédito, tomado del sistema viejo
 * (pantalla «Cambiar Estado»). Espejo de `types_credit_statuses` y
 * `types_credit_sub_statuses`: el subestado PERTENECE a un estado (FK al
 * padre), así que el selector es dependiente — elegir estado filtra los
 * subestados.
 *
 * Mapeo padre→hijos CONFIRMADO por el usuario (2026-08-17): RENUENTE agrupa
 * FALLECIDO, NO CONTESTA e INSOLVENTE; los demás estados llevan su subestado
 * homónimo, y ACUERDO sus dos (de pago / incumplido).
 */

export interface EstadoCatalogo {
  /** `code` del catálogo, como en BD. */
  code: string;
  label: string;
  subestados: Array<{ code: string; label: string }>;
}

export const ESTADOS: EstadoCatalogo[] = [
  {
    code: "ACUERDO",
    label: "ACUERDO",
    subestados: [
      { code: "ACUERDO_DE_PAGO", label: "ACUERDO DE PAGO" },
      { code: "ACUERDO_INCUMPLIDO", label: "ACUERDO INCUMPLIDO" },
    ],
  },
  {
    code: "ILOCALIZADO",
    label: "ILOCALIZADO",
    subestados: [{ code: "ILOCALIZADO", label: "ILOCALIZADO" }],
  },
  {
    code: "JURIDICO",
    label: "JURIDICO",
    subestados: [{ code: "JURIDICO", label: "JURIDICO" }],
  },
  {
    code: "RENUENTE",
    label: "RENUENTE",
    subestados: [
      { code: "FALLECIDO", label: "FALLECIDO" },
      { code: "NO_CONTESTA", label: "NO CONTESTA" },
      { code: "INSOLVENTE", label: "INSOLVENTE" },
    ],
  },
  {
    code: "PAZ_Y_SALVO",
    label: "PAZ_Y_SALVO",
    subestados: [{ code: "PAZ_Y_SALVO", label: "PAZ_Y_SALVO" }],
  },
  {
    code: "LOCALIZADO",
    label: "LOCALIZADO",
    subestados: [{ code: "LOCALIZADO", label: "LOCALIZADO" }],
  },
];

/** Subestados del estado elegido; vacío si aún no hay estado. */
export function subestadosDe(estadoCode: string | null): Array<{ code: string; label: string }> {
  return ESTADOS.find((e) => e.code === estadoCode)?.subestados ?? [];
}
