import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ArrayItemShellProps {
  title: string;
  onRemove: () => void;
  children: React.ReactNode;
}

/** Panel de una fila dinámica (vehículo, propiedad...) con su botón de quitar. */
export const ArrayItemShell = ({
  title,
  onRemove,
  children,
}: ArrayItemShellProps): React.JSX.Element => (
  <div className="space-y-4 rounded-md border bg-card p-4">
    <div className="flex items-center justify-between">
      <span className="text-sm font-semibold text-foreground">{title}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Eliminar ${title.toLowerCase()}`}
        onClick={onRemove}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
    {children}
  </div>
);
