import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DrawerFooter } from '@/components/ui/drawer';
import type { ClientCatalogLabels } from '../../hooks/useClientCatalogLabels';
import type { ClientDetail } from '../../types/clients.types';
import { ClientHealthDetails } from '../ClientHealthDetails';
import { HealthForm } from '../profile-edit/HealthEditSection';
import { sectionByKey } from './sections';

interface HealthDrawerSectionProps {
  client: ClientDetail;
  editable: boolean;
  labels: ClientCatalogLabels;
}

/**
 * Contenido del drawer de Salud. Es uno-a-uno (D4): no hay lista ni "Nuevo";
 * el footer hace upsert con "Registrar información" / "Editar información".
 */
export const HealthDrawerSection = ({
  client,
  editable,
  labels,
}: HealthDrawerSectionProps): React.JSX.Element => {
  const definition = sectionByKey('health');
  const [isEditing, setIsEditing] = useState(false);
  const hasHealth = client.health !== null;

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {isEditing ? (
          <HealthForm
            clientId={client.id}
            health={client.health}
            onClose={() => setIsEditing(false)}
          />
        ) : hasHealth && client.health ? (
          <div className="rounded-lg border p-4">
            <ClientHealthDetails health={client.health} labels={labels} />
          </div>
        ) : (
          <div className="rounded-lg border border-dashed px-4 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              {definition.emptyMessage}
            </p>
          </div>
        )}
      </div>

      {editable && !isEditing ? (
        <DrawerFooter className="border-t">
          <Button
            type="button"
            className="w-full"
            onClick={() => setIsEditing(true)}
          >
            {hasHealth ? (
              <Pencil className="size-4" />
            ) : (
              <Plus className="size-4" />
            )}
            {hasHealth ? 'Editar información' : 'Registrar información'}
          </Button>
        </DrawerFooter>
      ) : null}
    </>
  );
};
