import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DrawerFooter } from '@/components/ui/drawer';

// Cuerpo genérico del drawer para las secciones de lista (teléfonos, correos,
// vehículos, propiedades, residencias, trabajos): un card por registro, el
// formulario inline existente al editar, y el botón "Nuevo" FIJO en el footer
// (plan 04 §3.2 — acción principal abajo, ancho completo). Sin eliminar (D5).

const NEW_ITEM_ID = '__new__';

interface DrawerListSectionProps<TItem extends { id: string }> {
  items: TItem[];
  editable: boolean;
  emptyMessage: string;
  newLabel: string;
  renderItemDetails: (item: TItem) => React.ReactNode;
  renderForm: (item: TItem | null, closeForm: () => void) => React.ReactNode;
  /**
   * Fila editable con acciones propias (ContactEditRow trae toggles y su
   * botón Editar). Si no se pasa, la fila editable es el detalle read-only
   * más un botón Editar genérico.
   */
  renderEditableRow?: (item: TItem, requestEdit: () => void) => React.ReactNode;
}

export const DrawerListSection = <TItem extends { id: string }>({
  items,
  editable,
  emptyMessage,
  newLabel,
  renderItemDetails,
  renderForm,
  renderEditableRow,
}: DrawerListSectionProps<TItem>): React.JSX.Element => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const closeForm = (): void => setEditingId(null);
  const isCreating = editingId === NEW_ITEM_ID;

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {items.length === 0 && !isCreating ? (
          <div className="rounded-lg border border-dashed px-4 py-10 text-center">
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : null}

        {items.map((item) => {
          if (editingId === item.id) {
            return <div key={item.id}>{renderForm(item, closeForm)}</div>;
          }
          if (editable && renderEditableRow) {
            return (
              <div key={item.id}>
                {renderEditableRow(item, () => setEditingId(item.id))}
              </div>
            );
          }
          return (
            <div key={item.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">{renderItemDetails(item)}</div>
                {editable ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="shrink-0"
                    onClick={() => setEditingId(item.id)}
                  >
                    <Pencil className="size-4" />
                    Editar
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}

        {isCreating ? renderForm(null, closeForm) : null}
      </div>

      {editable ? (
        <DrawerFooter className="border-t">
          <Button
            type="button"
            className="w-full"
            onClick={() => setEditingId(NEW_ITEM_ID)}
            disabled={isCreating}
          >
            <Plus className="size-4" />
            {newLabel}
          </Button>
        </DrawerFooter>
      ) : null}
    </>
  );
};
