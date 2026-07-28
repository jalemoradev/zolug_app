import { EMPTY_VALUE } from '@/lib/format';

// Primitivas visuales del perfil del cliente. Mismo patrón dt/dd del
// CompanyProfileCard: etiqueta en mayúsculas pequeñas y '—' para vacíos.

interface ProfileFieldProps {
  label: string;
  value: string | null | undefined;
}

export const ProfileField = ({
  label,
  value,
}: ProfileFieldProps): React.JSX.Element => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-medium">{value ?? EMPTY_VALUE}</dd>
  </div>
);

/** Resuelve un id de catálogo a su etiqueta; '—' si el catálogo no lo trae. */
export const labelFor = (
  labels: ReadonlyMap<string, string>,
  id: string | null | undefined
): string => {
  if (!id) return EMPTY_VALUE;
  return labels.get(id) ?? EMPTY_VALUE;
};
