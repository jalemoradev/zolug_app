import { Badge } from '@/components/ui/badge';
import { formatCop } from '@/lib/format';
import type { ClientCatalogLabels } from '../hooks/useClientCatalogLabels';
import type {
  ClientJob,
  ClientProperty,
  ClientResidence,
  ClientVehicle,
} from '../types/clients.types';
import { labelFor, ProfileField } from './ClientProfileFields';

// Detalle de cada registro del perfil (vehículo, propiedad, residencia,
// trabajo) con la grilla dt/dd. Los reutilizan el drawer de secciones
// (summary/) y los formularios de profile-edit/.

interface VehicleItemDetailsProps {
  vehicle: ClientVehicle;
  labels: ClientCatalogLabels;
}

export const VehicleItemDetails = ({
  vehicle,
  labels,
}: VehicleItemDetailsProps): React.JSX.Element => (
  <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
    <ProfileField
      label="Tipo"
      value={labelFor(labels.vehicleTypes, vehicle.typeVehicleId)}
    />
    <ProfileField
      label="Marca y modelo"
      value={`${vehicle.brand} ${vehicle.model}`}
    />
    <ProfileField label="Placa" value={vehicle.plate} />
    <ProfileField label="Descripción" value={vehicle.description} />
  </dl>
);

interface PropertyItemDetailsProps {
  property: ClientProperty;
  labels: ClientCatalogLabels;
}

export const PropertyItemDetails = ({
  property,
  labels,
}: PropertyItemDetailsProps): React.JSX.Element => (
  <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <ProfileField
      label="Tipo"
      value={labelFor(labels.propertyTypes, property.typePropertyId)}
    />
    <ProfileField
      label="Departamento"
      value={labelFor(labels.departments, property.departmentId)}
    />
    <ProfileField label="Ciudad" value={labelFor(labels.cities, property.cityId)} />
    <ProfileField label="Barrio" value={property.neighborhood} />
    <ProfileField label="Dirección" value={property.address} />
    <ProfileField
      label="Matrícula inmobiliaria"
      value={property.registrationNumber}
    />
    <ProfileField label="Descripción" value={property.description} />
  </dl>
);

interface ResidenceItemDetailsProps {
  residence: ClientResidence;
  labels: ClientCatalogLabels;
}

export const ResidenceItemDetails = ({
  residence,
  labels,
}: ResidenceItemDetailsProps): React.JSX.Element => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      {residence.isCurrent ? <Badge>Actual</Badge> : null}
      {residence.isAbroad ? <Badge variant="outline">En el exterior</Badge> : null}
    </div>
    <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ProfileField
        label="Departamento"
        value={labelFor(labels.departments, residence.departmentId)}
      />
      <ProfileField
        label="Ciudad"
        value={labelFor(labels.cities, residence.cityId)}
      />
      <ProfileField label="Barrio" value={residence.neighborhood} />
      <ProfileField label="Dirección" value={residence.address} />
      <ProfileField label="Descripción" value={residence.description} />
    </dl>
  </div>
);

interface JobItemDetailsProps {
  job: ClientJob;
  labels: ClientCatalogLabels;
}

export const JobItemDetails = ({
  job,
  labels,
}: JobItemDetailsProps): React.JSX.Element => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <p className="text-sm font-semibold">{job.employerName}</p>
      <Badge variant={job.isActive ? 'default' : 'secondary'}>
        {job.isActive ? 'Activo' : 'Inactivo'}
      </Badge>
    </div>
    <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ProfileField label="Teléfono del empleador" value={job.employerPhone} />
      <ProfileField label="Salario" value={formatCop(job.salary)} />
      <ProfileField
        label="Departamento"
        value={labelFor(labels.departments, job.departmentId)}
      />
      <ProfileField label="Ciudad" value={labelFor(labels.cities, job.cityId)} />
      <ProfileField label="Barrio" value={job.neighborhood} />
      <ProfileField label="Dirección" value={job.address} />
    </dl>
  </div>
);
