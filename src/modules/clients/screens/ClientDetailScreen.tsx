import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useGetClient } from '../hooks/useClients';
import { ROUTES } from '@/core/routes/paths';
import { formatCop } from '@/lib/format';
import { ScreenHeader } from '@/components/shared/ScreenHeader';
import { Button } from '@/components/ui/button';
import {
  HeaderListDropdown,
  type HeaderListItem,
} from '../components/detail/HeaderListDropdown';
import { ClientIdentityPanel } from '../components/detail/ClientIdentityPanel';
import { ClientDomainSheet } from '../components/detail/ClientDomainSheet';
import {
  type ClientDomain,
  type ClientSatellites,
} from '../components/detail/domains';

const FLASH_DURATION_MS = 1500;

// TODO: reemplazar por datos reales cuando exista el endpoint de créditos por
// cliente. "Procesos jurídicos" aún NO está en Docs/modelo-datos.md (pendiente
// de definir); el dropdown usa los campos indicados en client_detali.md.
const PLACEHOLDER_CREDITS: readonly HeaderListItem[] = [
  { id: 'cr-1', role: 'Titular', label: 'Bancolombia', value: formatCop(12_450_000) },
  { id: 'cr-2', role: 'Codeudor', label: 'Davivienda', value: formatCop(3_200_000) },
];
const PLACEHOLDER_PROCESSES: readonly HeaderListItem[] = [
  { id: 'pr-1', role: 'Demandado', label: 'No. 2023-00456' },
];

export const ClientDetailScreen = (): React.JSX.Element => {
  const navigate = useNavigate();
  const { clientId = '' } = useParams();
  const { data, isLoading, isError } = useGetClient(clientId);

  // Mutación EN MEMORIA (como el mockup): el estado satélite se siembra desde la
  // query y los sheets lo mutan localmente. El cableado real llega con el backend.
  const [satellites, setSatellites] = useState<ClientSatellites | null>(null);
  const [openDomain, setOpenDomain] = useState<ClientDomain | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setSatellites({
        phones: data.phones,
        emails: data.emails,
        residences: data.residences,
        jobs: data.jobs,
        health: data.health,
        vehicles: data.vehicles,
        properties: data.properties,
      });
    }
  }, [data]);

  const flashRow = (recordId: string): void => {
    setFlashId(recordId);
    setTimeout(() => setFlashId(null), FLASH_DURATION_MS);
  };

  const markPrimary = (domain: 'phones' | 'emails', recordId: string): void => {
    setSatellites((current) =>
      current
        ? {
            ...current,
            [domain]: current[domain].map((record) => ({
              ...record,
              isPrimary: record.id === recordId,
            })),
          }
        : current
    );
  };

  const toggleInUse = (domain: 'phones' | 'emails', recordId: string): void => {
    setSatellites((current) =>
      current
        ? {
            ...current,
            [domain]: current[domain].map((record) =>
              record.id === recordId
                ? { ...record, inUse: !record.inUse }
                : record
            ),
          }
        : current
    );
  };

  const markCurrent = (
    domain: 'residences' | 'jobs',
    recordId: string
  ): void => {
    setSatellites((current) => {
      if (!current) return current;
      if (domain === 'residences') {
        return {
          ...current,
          residences: current.residences.map((residence) => ({
            ...residence,
            isCurrent: residence.id === recordId,
          })),
        };
      }
      return {
        ...current,
        jobs: current.jobs.map((job) => ({
          ...job,
          isActive: job.id === recordId,
        })),
      };
    });
  };

  const addRecord = (
    domain: ClientDomain,
    values: Record<string, string>
  ): void => {
    const timestamp = new Date().toISOString();
    const recordId = crypto.randomUUID();
    const text = (name: string): string => values[name]?.trim() ?? '';
    const optional = (name: string): string | null => text(name) || null;

    setSatellites((current) => {
      if (!current) return current;
      switch (domain) {
        case 'phones':
          return {
            ...current,
            phones: [
              ...current.phones,
              {
                id: recordId,
                phoneNumber: text('phoneNumber'),
                description: optional('description'),
                // Reason: el mockup agrega sin marcas; el usuario decide luego.
                inUse: false,
                isPrimary: false,
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            ],
          };
        case 'emails':
          return {
            ...current,
            emails: [
              ...current.emails,
              {
                id: recordId,
                email: text('email'),
                description: optional('description'),
                inUse: false,
                isPrimary: false,
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            ],
          };
        case 'residences':
          return {
            ...current,
            residences: [
              ...current.residences,
              {
                id: recordId,
                isAbroad: false,
                departmentId: optional('departmentId'),
                cityId: optional('cityId'),
                neighborhood: optional('neighborhood'),
                address: optional('address'),
                description: optional('description'),
                isCurrent: false,
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            ],
          };
        case 'jobs':
          return {
            ...current,
            jobs: [
              ...current.jobs,
              {
                id: recordId,
                departmentId: text('departmentId'),
                cityId: text('cityId'),
                neighborhood: text('neighborhood'),
                address: text('address'),
                employerName: text('employerName'),
                employerPhone: text('employerPhone'),
                salary: Number(text('salary')) || 0,
                isActive: false,
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            ],
          };
        case 'health':
          return {
            ...current,
            health: {
              id: recordId,
              typeHealthRegimeId: text('typeHealthRegimeId'),
              typeHealthEntityId: text('typeHealthEntityId'),
              // El form del sheet solo pide EPS/Régimen/Estado (como el mockup).
              typeHealthAffiliateId: '',
              typeHealthStatusId: text('typeHealthStatusId'),
              sisbenLevel: null,
              createdAt: timestamp,
              updatedAt: timestamp,
            },
          };
        case 'vehicles':
          return {
            ...current,
            vehicles: [
              ...current.vehicles,
              {
                id: recordId,
                typeVehicleId: text('typeVehicleId'),
                brand: text('brand'),
                model: text('model'),
                plate: text('plate'),
                description: optional('description'),
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            ],
          };
        case 'properties':
          return {
            ...current,
            properties: [
              ...current.properties,
              {
                id: recordId,
                typePropertyId: text('typePropertyId'),
                departmentId: text('departmentId'),
                cityId: text('cityId'),
                neighborhood: text('neighborhood'),
                address: text('address'),
                registrationNumber: null,
                description: optional('description'),
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            ],
          };
      }
    });
    flashRow(recordId);
  };

  // El resumen refleja las mutaciones locales (p. ej. cambiar el principal).
  const mergedClient = data && satellites ? { ...data, ...satellites } : null;

  return (
    <div>
      <ScreenHeader
        title="Detalle de cliente"
        description="Ficha de la persona · contacto, ubicación, laboral y salud"
        actions={
          <>
            <HeaderListDropdown
              title="Créditos"
              items={PLACEHOLDER_CREDITS}
              emptyText="Sin créditos registrados"
            />
            <HeaderListDropdown
              title="Procesos jurídicos"
              items={PLACEHOLDER_PROCESSES}
              emptyText="Sin procesos registrados"
            />
          </>
        }
      />

      <div className="space-y-4 p-6 max-sm:p-4">
        {isLoading && (
          <>
            <div className="h-24 animate-pulse rounded-[14px] border bg-surface" />
            <div className="h-72 animate-pulse rounded-[14px] border bg-surface" />
          </>
        )}

        {isError && !isLoading && (
          <div className="rounded-[14px] border bg-surface px-6 py-14 text-center">
            <b className="block text-body font-semibold text-foreground">
              No se pudo cargar el cliente
            </b>
            <span className="text-body text-muted-foreground">
              Verifique la conexión o vuelva al listado.
            </span>
            <div className="mt-4">
              <Button
                variant="outline"
                onClick={() => navigate(ROUTES.CLIENTS)}
                className="h-9 rounded-[9px] bg-elevated"
              >
                Volver a clientes
              </Button>
            </div>
          </div>
        )}

        {mergedClient && (
          <ClientIdentityPanel
            client={mergedClient}
            onOpenDomain={setOpenDomain}
          />
        )}
      </div>

      {satellites && (
        <ClientDomainSheet
          domain={openDomain}
          satellites={satellites}
          onClose={() => setOpenDomain(null)}
          onMarkPrimary={markPrimary}
          onToggleInUse={toggleInUse}
          onMarkCurrent={markCurrent}
          onAddRecord={addRecord}
          flashId={flashId}
        />
      )}
    </div>
  );
};
