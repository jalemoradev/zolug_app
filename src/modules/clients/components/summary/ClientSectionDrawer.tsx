import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useClientCatalogLabels } from '../../hooks/useClientCatalogLabels';
import type { ClientDetail } from '../../types/clients.types';
import {
  JobItemDetails,
  PropertyItemDetails,
  ResidenceItemDetails,
  VehicleItemDetails,
} from '../ClientProfileItems';
import { JobForm } from '../profile-edit/JobsEditSection';
import { PropertyForm } from '../profile-edit/PropertiesEditSection';
import { ResidenceForm } from '../profile-edit/ResidencesEditSection';
import { VehicleForm } from '../profile-edit/VehiclesEditSection';
import {
  EmailsDrawerSection,
  PhonesDrawerSection,
} from './ContactDrawerSections';
import { DrawerListSection } from './DrawerListSection';
import { HealthDrawerSection } from './HealthDrawerSection';
import { sectionByKey, type ClientSectionKey } from './sections';

interface ClientSectionDrawerProps {
  client: ClientDetail;
  /** Sección abierta; null = drawer cerrado. */
  section: ClientSectionKey | null;
  editable: boolean;
  onClose: () => void;
}

interface SectionContentProps {
  client: ClientDetail;
  section: ClientSectionKey;
  editable: boolean;
}

const SectionContent = ({
  client,
  section,
  editable,
}: SectionContentProps): React.JSX.Element => {
  const catalogLabels = useClientCatalogLabels();
  const definition = sectionByKey(section);

  switch (section) {
    case 'phones':
      return <PhonesDrawerSection client={client} editable={editable} />;
    case 'emails':
      return <EmailsDrawerSection client={client} editable={editable} />;
    case 'vehicles':
      return (
        <DrawerListSection
          items={client.vehicles}
          editable={editable}
          emptyMessage={definition.emptyMessage}
          newLabel={definition.newLabel ?? ''}
          renderItemDetails={(vehicle) => (
            <VehicleItemDetails vehicle={vehicle} labels={catalogLabels} />
          )}
          renderForm={(vehicle, closeForm) => (
            <VehicleForm
              clientId={client.id}
              vehicle={vehicle}
              onClose={closeForm}
            />
          )}
        />
      );
    case 'properties':
      return (
        <DrawerListSection
          items={client.properties}
          editable={editable}
          emptyMessage={definition.emptyMessage}
          newLabel={definition.newLabel ?? ''}
          renderItemDetails={(property) => (
            <PropertyItemDetails property={property} labels={catalogLabels} />
          )}
          renderForm={(property, closeForm) => (
            <PropertyForm
              clientId={client.id}
              property={property}
              onClose={closeForm}
            />
          )}
        />
      );
    case 'residences':
      return (
        <DrawerListSection
          items={client.residences}
          editable={editable}
          emptyMessage={definition.emptyMessage}
          newLabel={definition.newLabel ?? ''}
          renderItemDetails={(residence) => (
            <ResidenceItemDetails residence={residence} labels={catalogLabels} />
          )}
          renderForm={(residence, closeForm) => (
            <ResidenceForm
              clientId={client.id}
              residence={residence}
              onClose={closeForm}
            />
          )}
        />
      );
    case 'jobs':
      return (
        <DrawerListSection
          items={client.jobs}
          editable={editable}
          emptyMessage={definition.emptyMessage}
          newLabel={definition.newLabel ?? ''}
          renderItemDetails={(job) => (
            <JobItemDetails job={job} labels={catalogLabels} />
          )}
          renderForm={(job, closeForm) => (
            <JobForm clientId={client.id} job={job} onClose={closeForm} />
          )}
        />
      );
    case 'health':
      return (
        <HealthDrawerSection
          client={client}
          editable={editable}
          labels={catalogLabels}
        />
      );
  }
};

/**
 * Drawer lateral derecho (vaul) con la información de una sección del
 * cliente (plan 04 §3.2). Overlay no bloqueante para teclado: Esc, overlay
 * o la X cierran, y el foco vuelve a la card que lo abrió.
 */
export const ClientSectionDrawer = ({
  client,
  section,
  editable,
  onClose,
}: ClientSectionDrawerProps): React.JSX.Element => {
  const definition = section ? sectionByKey(section) : null;
  const SectionIcon = definition?.icon;

  return (
    <Drawer
      direction="right"
      open={section !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {/* Reason: los dl del perfil usan breakpoints de viewport (hasta 4
          columnas); dentro del drawer angosto se fuerzan a 1–2 columnas. */}
      <DrawerContent className="sm:max-w-lg [&_dl]:grid-cols-1 [&_dl]:gap-4 sm:[&_dl]:grid-cols-2">
        {section && definition && SectionIcon ? (
          <>
            <DrawerHeader className="flex-row items-start justify-between border-b">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border">
                  <SectionIcon aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <DrawerTitle>{definition.label}</DrawerTitle>
                  <DrawerDescription>{client.fullName}</DrawerDescription>
                </div>
              </div>
              <DrawerClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Cerrar panel"
                >
                  <X className="size-4" />
                </Button>
              </DrawerClose>
            </DrawerHeader>
            <SectionContent
              client={client}
              section={section}
              editable={editable}
            />
          </>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
};
