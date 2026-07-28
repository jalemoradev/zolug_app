import { useState, type ReactNode } from 'react';
import { Plus, X } from 'lucide-react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import { EMPTY_VALUE, formatCop } from '@/lib/format';
import {
  DOMAIN_META,
  type ClientDomain,
  type ClientSatellites,
} from './domains';
import {
  AddRecordForm,
  MarkFlag,
  MarkSwitch,
  SHEET_C,
  SHEET_CF,
  SHEET_TD,
  SHEET_TH,
  type AddFormField,
} from './sheet-parts';

// Campos del form de alta = columnas de la tabla (como el mockup). Los campos
// type* son FKs a catálogos (types_) en el modelo real; en modo mock se capturan
// como texto libre. TODO: selects de catálogo cuando el backend exponga types_.
const ADD_FIELDS: Record<ClientDomain, readonly AddFormField[]> = {
  phones: [
    { name: 'phoneNumber', label: 'Número', type: 'tel', required: true },
    { name: 'description', label: 'Descripción' },
  ],
  emails: [
    { name: 'email', label: 'Correo', type: 'email', required: true },
    { name: 'description', label: 'Descripción' },
  ],
  residences: [
    { name: 'departmentId', label: 'Departamento', required: true },
    { name: 'cityId', label: 'Ciudad' },
    { name: 'neighborhood', label: 'Barrio/Vereda' },
    { name: 'address', label: 'Dirección' },
    { name: 'description', label: 'Detalle' },
  ],
  jobs: [
    { name: 'employerName', label: 'Empleador', required: true },
    { name: 'employerPhone', label: 'Teléfono', type: 'tel' },
    { name: 'cityId', label: 'Ciudad' },
    { name: 'address', label: 'Dirección' },
    { name: 'salary', label: 'Salario', type: 'number' },
  ],
  health: [
    { name: 'typeHealthEntityId', label: 'EPS', required: true },
    { name: 'typeHealthRegimeId', label: 'Régimen' },
    { name: 'typeHealthStatusId', label: 'Estado' },
  ],
  vehicles: [
    { name: 'typeVehicleId', label: 'Tipo', required: true },
    { name: 'brand', label: 'Marca' },
    { name: 'model', label: 'Modelo' },
    { name: 'plate', label: 'Placa' },
    { name: 'description', label: 'Descripción' },
  ],
  properties: [
    { name: 'typePropertyId', label: 'Tipo', required: true },
    { name: 'departmentId', label: 'Departamento' },
    { name: 'cityId', label: 'Ciudad' },
    { name: 'neighborhood', label: 'Barrio/Vereda' },
    { name: 'address', label: 'Dirección' },
    { name: 'description', label: 'Descripción' },
  ],
};

// Fila principal/actual: ancla visual (.bs-table .is-primary).
const ROW_PRIMARY = 'bg-[color-mix(in_srgb,var(--brand)_8%,transparent)]';

// Celda de dato: valor vacío en muted con em dash.
const Cell = ({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}): React.JSX.Element => (
  <td className={cn(SHEET_TD, className)}>
    {children === undefined || children === null || children === '' ? (
      <span className="text-muted-foreground">{EMPTY_VALUE}</span>
    ) : (
      children
    )}
  </td>
);

interface ClientDomainSheetProps {
  domain: ClientDomain | null;
  satellites: ClientSatellites;
  onClose: () => void;
  onMarkPrimary: (domain: 'phones' | 'emails', recordId: string) => void;
  onToggleInUse: (domain: 'phones' | 'emails', recordId: string) => void;
  onMarkCurrent: (domain: 'residences' | 'jobs', recordId: string) => void;
  onAddRecord: (domain: ClientDomain, values: Record<string, string>) => void;
  flashId: string | null;
}

// Bottom sheet por dominio (client_detali.html .bs): 100% del ancho, esquinas
// rectas, grabber, cabecera con icono en acento + contador + regla, "Agregar"
// primario, form de alta sobre la tabla y fila nueva con flash.
export const ClientDomainSheet = ({
  domain,
  satellites,
  onClose,
  onMarkPrimary,
  onToggleInUse,
  onMarkCurrent,
  onAddRecord,
  flashId,
}: ClientDomainSheetProps): React.JSX.Element | null => {
  const [isAdding, setIsAdding] = useState(false);

  if (!domain) return null;
  const meta = DOMAIN_META[domain];

  const recordCount =
    domain === 'health'
      ? satellites.health
        ? 1
        : 0
      : satellites[domain].length;
  const subtitle = `${recordCount} ${recordCount === 1 ? 'registro' : 'registros'} · ${meta.rule}`;

  // Salud es registro único en el modelo: solo se puede agregar si no existe.
  const canAdd = domain !== 'health' || satellites.health === null;

  const rowClass = (isAnchor: boolean, recordId: string): string =>
    cn(
      'transition-colors last:[&>td]:border-b-0 hover:bg-accent',
      isAnchor && ROW_PRIMARY,
      recordId === flashId && 'animate-bs-flash'
    );

  const thC = cn(SHEET_TH, SHEET_C);
  const tdC = cn(SHEET_TD, SHEET_C);

  return (
    <Drawer open onOpenChange={(open) => !open && onClose()}>
      <DrawerContent
        className={cn(
          'max-h-[86vh] rounded-t-none border-t bg-surface',
          // Grabber del mockup: 44×4, redondeado, color --border.
          '[&>div:first-child]:mt-2.5 [&>div:first-child]:h-1 [&>div:first-child]:w-11 [&>div:first-child]:rounded-full [&>div:first-child]:bg-border'
        )}
      >
        {/* Cabecera (.bs-head) */}
        <div className="flex flex-none items-center gap-3.5 border-b border-hair px-7 pb-4 pt-3.5 text-left">
          <span
            aria-hidden
            className="grid size-10 flex-none place-items-center rounded-[11px] border bg-elevated text-brand"
          >
            <meta.icon className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col gap-px">
            <DrawerTitle className="text-heading leading-tight">
              {meta.title}
            </DrawerTitle>
            <DrawerDescription className="truncate text-label normal-case tracking-normal text-muted-foreground tabular-nums">
              {subtitle}
            </DrawerDescription>
          </div>
          <div className="ml-auto flex flex-none items-center gap-2.5">
            {canAdd && !isAdding && (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="inline-flex h-[38px] items-center gap-2 rounded-[10px] bg-primary px-4 text-label font-medium normal-case tracking-normal text-white transition-[filter] hover:brightness-108"
              >
                <Plus className="size-4" />
                Agregar
              </button>
            )}
            <DrawerClose asChild>
              <button
                type="button"
                aria-label="Cerrar"
                className="grid size-10 flex-none place-items-center rounded-[10px] border bg-surface text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
              >
                <X className="size-[18px]" />
              </button>
            </DrawerClose>
          </div>
        </div>

        {/* Cuerpo (.bs-body): form de alta arriba + tabla */}
        <div className="min-h-0 flex-1 overflow-auto px-7 pb-7 pt-4">
          {isAdding && (
            <AddRecordForm
              fields={ADD_FIELDS[domain]}
              onSave={(values) => {
                onAddRecord(domain, values);
                setIsAdding(false);
              }}
              onCancel={() => setIsAdding(false)}
            />
          )}

          {recordCount === 0 && !isAdding ? (
            <div className="px-4 py-[52px] text-center text-body text-muted-foreground">
              <span
                aria-hidden
                className="mb-3.5 inline-grid size-14 place-items-center rounded-2xl border bg-elevated"
              >
                <meta.icon className="size-6" />
              </span>
              <b className="block font-semibold text-foreground">
                Sin registros
              </b>
              Aún no hay {meta.title.toLowerCase()}. Use “Agregar” para
              registrar el primero.
            </div>
          ) : (
            <table className="w-full border-collapse">
              {domain === 'phones' && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>Número</th>
                      <th className={SHEET_TH}>Descripción</th>
                      <th className={cn(thC, SHEET_CF)}>En uso</th>
                      <th className={thC}>Principal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satellites.phones.map((phone) => (
                      <tr key={phone.id} className={rowClass(phone.isPrimary, phone.id)}>
                        <Cell className={cn('tabular-nums', phone.isPrimary && 'font-semibold')}>
                          {phone.phoneNumber}
                        </Cell>
                        <Cell>{phone.description}</Cell>
                        <td className={cn(tdC, SHEET_CF)}>
                          <MarkSwitch
                            checked={phone.inUse}
                            onToggle={() => onToggleInUse('phones', phone.id)}
                            ariaLabel="En uso"
                          />
                        </td>
                        <td className={tdC}>
                          <MarkFlag
                            checked={phone.isPrimary}
                            flagLabel="Principal"
                            onSelect={() => onMarkPrimary('phones', phone.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {domain === 'emails' && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>Correo</th>
                      <th className={SHEET_TH}>Descripción</th>
                      <th className={cn(thC, SHEET_CF)}>En uso</th>
                      <th className={thC}>Principal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satellites.emails.map((email) => (
                      <tr key={email.id} className={rowClass(email.isPrimary, email.id)}>
                        <Cell className={cn(email.isPrimary && 'font-semibold')}>
                          {email.email}
                        </Cell>
                        <Cell>{email.description}</Cell>
                        <td className={cn(tdC, SHEET_CF)}>
                          <MarkSwitch
                            checked={email.inUse}
                            onToggle={() => onToggleInUse('emails', email.id)}
                            ariaLabel="En uso"
                          />
                        </td>
                        <td className={tdC}>
                          <MarkFlag
                            checked={email.isPrimary}
                            flagLabel="Principal"
                            onSelect={() => onMarkPrimary('emails', email.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {domain === 'residences' && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>Departamento</th>
                      <th className={SHEET_TH}>Ciudad</th>
                      <th className={SHEET_TH}>Barrio/Vereda</th>
                      <th className={SHEET_TH}>Dirección</th>
                      <th className={SHEET_TH}>Detalle</th>
                      <th className={cn(thC, SHEET_CF)}>Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satellites.residences.map((residence) => (
                      <tr
                        key={residence.id}
                        className={rowClass(residence.isCurrent, residence.id)}
                      >
                        <Cell className={cn(residence.isCurrent && 'font-semibold')}>
                          {residence.departmentId}
                        </Cell>
                        <Cell>{residence.cityId}</Cell>
                        <Cell>{residence.neighborhood}</Cell>
                        <Cell>{residence.address}</Cell>
                        <Cell>{residence.description}</Cell>
                        <td className={cn(tdC, SHEET_CF)}>
                          <MarkFlag
                            checked={residence.isCurrent}
                            flagLabel="Actual"
                            onSelect={() => onMarkCurrent('residences', residence.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {domain === 'jobs' && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>Empleador</th>
                      <th className={SHEET_TH}>Teléfono</th>
                      <th className={SHEET_TH}>Ciudad</th>
                      <th className={SHEET_TH}>Dirección</th>
                      <th className={SHEET_TH}>Salario</th>
                      <th className={cn(thC, SHEET_CF)}>Activo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satellites.jobs.map((job) => (
                      <tr key={job.id} className={rowClass(job.isActive, job.id)}>
                        <Cell className={cn(job.isActive && 'font-semibold')}>
                          {job.employerName}
                        </Cell>
                        <Cell className="tabular-nums">{job.employerPhone}</Cell>
                        <Cell>{job.cityId}</Cell>
                        <Cell>{job.address}</Cell>
                        <Cell className="whitespace-nowrap tabular-nums">
                          {formatCop(job.salary)}
                        </Cell>
                        <td className={cn(tdC, SHEET_CF)}>
                          <MarkFlag
                            checked={job.isActive}
                            flagLabel="Activo"
                            onSelect={() => onMarkCurrent('jobs', job.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {domain === 'health' && satellites.health && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>EPS</th>
                      <th className={SHEET_TH}>Régimen</th>
                      <th className={SHEET_TH}>Estado</th>
                      <th className={cn(thC, SHEET_CF)}>Vigente</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className={rowClass(true, satellites.health.id)}>
                      <Cell className="font-semibold">
                        {satellites.health.typeHealthEntityId}
                      </Cell>
                      <Cell>{satellites.health.typeHealthRegimeId}</Cell>
                      <Cell>{satellites.health.typeHealthStatusId}</Cell>
                      <td className={cn(tdC, SHEET_CF)}>
                        <MarkFlag checked flagLabel="Vigente" onSelect={() => {}} />
                      </td>
                    </tr>
                  </tbody>
                </>
              )}

              {domain === 'vehicles' && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>Tipo</th>
                      <th className={SHEET_TH}>Marca</th>
                      <th className={SHEET_TH}>Modelo</th>
                      <th className={SHEET_TH}>Placa</th>
                      <th className={SHEET_TH}>Descripción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satellites.vehicles.map((vehicle) => (
                      <tr key={vehicle.id} className={rowClass(false, vehicle.id)}>
                        <Cell>{vehicle.typeVehicleId}</Cell>
                        <Cell>{vehicle.brand}</Cell>
                        <Cell>{vehicle.model}</Cell>
                        <Cell className="tabular-nums">{vehicle.plate}</Cell>
                        <Cell>{vehicle.description}</Cell>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {domain === 'properties' && (
                <>
                  <thead>
                    <tr>
                      <th className={SHEET_TH}>Tipo</th>
                      <th className={SHEET_TH}>Departamento</th>
                      <th className={SHEET_TH}>Ciudad</th>
                      <th className={SHEET_TH}>Barrio/Vereda</th>
                      <th className={SHEET_TH}>Dirección</th>
                      <th className={SHEET_TH}>Descripción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {satellites.properties.map((property) => (
                      <tr key={property.id} className={rowClass(false, property.id)}>
                        <Cell>{property.typePropertyId}</Cell>
                        <Cell>{property.departmentId}</Cell>
                        <Cell>{property.cityId}</Cell>
                        <Cell>{property.neighborhood}</Cell>
                        <Cell>{property.address}</Cell>
                        <Cell>{property.description}</Cell>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
            </table>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
};
