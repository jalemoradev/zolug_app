// Formateadores compartidos de presentación. El valor vacío canónico es '—'.

export const EMPTY_VALUE = '—';

const copCurrencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** Dinero en COP. Acepta string (decimales de Postgres) o number. */
export const formatCop = (
  rawAmount: string | number | null | undefined
): string => {
  if (rawAmount === undefined || rawAmount === null || rawAmount === '') {
    return EMPTY_VALUE;
  }
  const numericAmount = Number(rawAmount);
  if (Number.isNaN(numericAmount)) return EMPTY_VALUE;
  return copCurrencyFormatter.format(numericAmount);
};

// Reason: formatear desde el string y no desde Date — un ISO date-only se
// interpreta como medianoche UTC y en Colombia (UTC-5) retrocede un día.
export const formatDate = (isoDate: string | null | undefined): string => {
  if (!isoDate) return EMPTY_VALUE;
  const [year, month, day] = isoDate.slice(0, 10).split('-');
  if (!year || !month || !day) return EMPTY_VALUE;
  return `${day}/${month}/${year}`;
};
