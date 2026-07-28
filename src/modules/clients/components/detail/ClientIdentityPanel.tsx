import type { ReactNode } from 'react';
import { Car, Home } from 'lucide-react';
import { EMPTY_VALUE, formatCop } from '@/lib/format';
import type { ClientDetail } from '../../types/clients.types';
import { DOMAIN_META, DOMAIN_ORDER, type ClientDomain } from './domains';

interface ClientIdentityPanelProps {
  client: ClientDetail;
  onOpenDomain: (domain: ClientDomain) => void;
}

const getInitials = (fullName: string): string =>
  fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

// Grilla de campos COMPARTIDA por todas las secciones (cd-fields del mockup):
// 5 columnas → 3 (≤980px) → 2 (≤620px). Columnas alineadas entre secciones.
const FIELDS_GRID =
  'grid grid-cols-5 gap-x-6 gap-y-4 max-[980px]:grid-cols-3 max-[620px]:grid-cols-2';

// dt/dd fieles al mockup: dt = label uppercase muted; dd = body tabular.
const FieldDef = ({
  label,
  children,
}: {
  label: string;
  children?: ReactNode;
}): React.JSX.Element => (
  <div className="min-w-0">
    <dt className="mb-[3px] text-label uppercase text-muted-foreground">
      {label}
    </dt>
    <dd className="m-0 text-body text-foreground tabular-nums [overflow-wrap:anywhere]">
      {children ?? <span className="text-muted-foreground">{EMPTY_VALUE}</span>}
    </dd>
  </div>
);

// Sección interna de la card: separada por border-top hairline + label uppercase.
const Section = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}): React.JSX.Element => (
  <div className="border-t border-hair px-5 pb-[18px] pt-3.5">
    <span className="mb-3.5 block text-label uppercase text-muted-foreground">
      {label}
    </span>
    {children}
  </div>
);

// Panel de identidad (client_detali.html .cd-panel): UN solo panel con la fila
// de la persona + 7 iconos de dominio, y las secciones de resumen adentro.
export const ClientIdentityPanel = ({
  client,
  onOpenDomain,
}: ClientIdentityPanelProps): React.JSX.Element => {
  const primaryPhone =
    client.phones.find((phone) => phone.isPrimary) ?? client.phones[0];
  const primaryEmail =
    client.emails.find((email) => email.isPrimary) ?? client.emails[0];
  const currentResidence =
    client.residences.find((residence) => residence.isCurrent) ??
    client.residences[0];
  const activeJob = client.jobs.find((job) => job.isActive) ?? client.jobs[0];

  return (
    <section className="overflow-hidden rounded-[14px] border bg-surface">
      {/* Persona: avatar + nombre + documento · iconos de dominio a la derecha */}
      <div className="flex flex-wrap items-center gap-[18px] px-5 py-[18px]">
        <span
          aria-hidden
          className="grid size-14 flex-none place-items-center rounded-full border bg-elevated text-heading"
        >
          {getInitials(client.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-subheading">{client.fullName}</h2>
          <p className="mt-[3px] text-caption text-muted-foreground tabular-nums">
            <strong className="font-semibold text-foreground">
              {client.documentType} {client.documentNumber}
            </strong>
          </p>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {DOMAIN_ORDER.map((domain) => {
            const meta = DOMAIN_META[domain];
            return (
              <button
                key={domain}
                type="button"
                aria-label={meta.title}
                title={meta.title}
                onClick={() => onOpenDomain(domain)}
                className="grid size-10 place-items-center rounded-[10px] border bg-surface text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
              >
                <meta.icon className="size-[18px]" />
              </button>
            );
          })}
        </div>
      </div>

      <Section label="Contacto">
        <dl className={FIELDS_GRID}>
          <FieldDef label="Teléfono principal">
            {primaryPhone?.phoneNumber}
          </FieldDef>
          <FieldDef label="Correo">{primaryEmail?.email}</FieldDef>
        </dl>
      </Section>

      <Section label="Ubicación">
        <dl className={FIELDS_GRID}>
          <FieldDef label="Departamento">
            {currentResidence?.departmentId}
          </FieldDef>
          <FieldDef label="Ciudad">{currentResidence?.cityId}</FieldDef>
          <FieldDef label="Barrio/Vereda">
            {currentResidence?.neighborhood}
          </FieldDef>
          <FieldDef label="Dirección">{currentResidence?.address}</FieldDef>
          <FieldDef label="Detalle">{currentResidence?.description}</FieldDef>
        </dl>
      </Section>

      <Section label="Salud">
        <dl className={FIELDS_GRID}>
          <FieldDef label="EPS">{client.health?.typeHealthEntityId}</FieldDef>
          <FieldDef label="Régimen">
            {client.health?.typeHealthRegimeId}
          </FieldDef>
          <FieldDef label="Estado">
            {client.health?.typeHealthStatusId}
          </FieldDef>
        </dl>
      </Section>

      <Section label="Trabajo">
        <dl className={FIELDS_GRID}>
          <FieldDef label="Empleador">{activeJob?.employerName}</FieldDef>
          <FieldDef label="Teléfono">{activeJob?.employerPhone}</FieldDef>
          <FieldDef label="Salario">
            {activeJob ? formatCop(activeJob.salary) : undefined}
          </FieldDef>
          <FieldDef label="Ciudad">{activeJob?.cityId}</FieldDef>
          <FieldDef label="Dirección">{activeJob?.address}</FieldDef>
        </dl>
      </Section>

      <Section label="Bienes">
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          <button
            type="button"
            onClick={() => onOpenDomain('vehicles')}
            className="group flex items-center gap-2.5"
          >
            <Car className="size-[18px] flex-none text-muted-foreground" />
            <span className="text-label uppercase text-muted-foreground transition-colors group-hover:text-foreground">
              Vehículos
            </span>
            <span className="inline-flex h-6 items-center rounded-full bg-accent px-2.5 text-label normal-case tracking-normal text-foreground tabular-nums">
              {client.vehicles.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDomain('properties')}
            className="group flex items-center gap-2.5"
          >
            <Home className="size-[18px] flex-none text-muted-foreground" />
            <span className="text-label uppercase text-muted-foreground transition-colors group-hover:text-foreground">
              Propiedades
            </span>
            <span className="inline-flex h-6 items-center rounded-full bg-accent px-2.5 text-label normal-case tracking-normal text-foreground tabular-nums">
              {client.properties.length}
            </span>
          </button>
        </div>
      </Section>
    </section>
  );
};
