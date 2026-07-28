import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ClientDetail } from '../../types/clients.types';
import { ClientSectionDrawer } from './ClientSectionDrawer';
import {
  CLIENT_SECTIONS,
  sectionCount,
  type ClientSectionKey,
} from './sections';

interface ClientSummaryCardsProps {
  client: ClientDetail;
  /** true en Gestión para el asesor dueño: el drawer permite agregar/editar (D5). */
  editable?: boolean;
}

interface CardBadge {
  label: string;
  isEmpty: boolean;
}

/** Salud es uno-a-uno (D4): badge textual en vez de conteo. */
const badgeFor = (client: ClientDetail, key: ClientSectionKey): CardBadge => {
  if (key === 'health') {
    return client.health !== null
      ? { label: 'Registrada', isEmpty: false }
      : { label: 'Sin registrar', isEmpty: true };
  }
  const count = sectionCount(client, key);
  return { label: String(count), isEmpty: count === 0 };
};

/**
 * Grilla de cards resumen del perfil del cliente (plan 04 §3.1): una card
 * compacta por sección con el conteo en badge; clic abre el drawer lateral
 * con el detalle. Reemplaza al perfil largo de secciones apiladas.
 */
export const ClientSummaryCards = ({
  client,
  editable = false,
}: ClientSummaryCardsProps): React.JSX.Element => {
  const [openSection, setOpenSection] = useState<ClientSectionKey | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {CLIENT_SECTIONS.map((section) => {
          const badge = badgeFor(client, section.key);
          const SectionIcon = section.icon;
          const badgeDescription =
            section.key === 'health'
              ? badge.label.toLowerCase()
              : `${badge.label} ${badge.label === '1' ? 'registro' : 'registros'}`;

          return (
            <button
              key={section.key}
              type="button"
              aria-label={`${section.label}, ${badgeDescription}`}
              onClick={() => setOpenSection(section.key)}
              className={cn(
                'flex h-20 flex-col justify-between rounded-xl border bg-card p-4 text-left',
                'transition-colors duration-150 hover:border-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
              )}
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <SectionIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                {section.label}
              </span>
              <Badge
                variant={badge.isEmpty ? 'outline' : 'secondary'}
                className={cn(
                  'tabular-nums',
                  badge.isEmpty && 'text-muted-foreground'
                )}
              >
                {badge.label}
              </Badge>
            </button>
          );
        })}
      </div>

      <ClientSectionDrawer
        client={client}
        section={openSection}
        editable={editable}
        onClose={() => setOpenSection(null)}
      />
    </>
  );
};
