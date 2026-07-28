import { Loader2, Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

interface ContactEditRowProps {
  value: string;
  description: string | null;
  inUse: boolean;
  isPrimary: boolean;
  /** Spinner local de la fila mientras se guarda un toggle (no bloquea nada). */
  isSaving: boolean;
  onToggleInUse: (checked: boolean) => void;
  onTogglePrimary: (checked: boolean) => void;
  onEdit: () => void;
}

/**
 * Fila de teléfono/correo en modo editable: toggles rápidos de "En uso"
 * (la baja lógica del asesor, D5) y "Principal", más la acción Editar.
 */
export const ContactEditRow = ({
  value,
  description,
  inUse,
  isPrimary,
  isSaving,
  onToggleInUse,
  onTogglePrimary,
  onEdit,
}: ContactEditRowProps): React.JSX.Element => (
  <div className="rounded-lg border p-3">
    <div className="flex flex-wrap items-center gap-2">
      <span className="break-all text-sm font-medium tabular-nums">{value}</span>
      {isPrimary ? <Badge>Principal</Badge> : null}
      {!inUse ? <Badge variant="secondary">Fuera de uso</Badge> : null}
      {isSaving ? (
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      ) : null}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="ml-auto"
        onClick={onEdit}
        disabled={isSaving}
      >
        <Pencil className="size-4" />
        Editar
      </Button>
    </div>
    {description ? (
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    ) : null}
    <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
      <label className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
        <Checkbox
          checked={inUse}
          disabled={isSaving}
          onCheckedChange={(checked) => onToggleInUse(checked === true)}
        />
        En uso
      </label>
      <label className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
        <Checkbox
          checked={isPrimary}
          disabled={isSaving}
          onCheckedChange={(checked) => onTogglePrimary(checked === true)}
        />
        Principal
      </label>
    </div>
  </div>
);
