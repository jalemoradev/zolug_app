import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useGetVehicleTypes } from '@/modules/types/hooks/useTypes';
import {
  useAddClientVehicle,
  useUpdateClientVehicle,
} from '../../hooks/useClientSatellites';
import { toOptionalText } from '../../schemas/createClient.mapper';
import {
  EMPTY_VEHICLE_ROW,
  vehicleRowSchema,
  type VehicleRowValues,
} from '../../schemas/createClient.schema';
import type { ClientVehicle, CreateClientVehicle } from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import { CatalogSelectRowField, TextRowField } from './RowFormFields';

const toVehiclePayload = (values: VehicleRowValues): CreateClientVehicle => ({
  typeVehicleId: values.typeVehicleId,
  brand: values.brand.trim(),
  model: values.model.trim(),
  plate: values.plate.trim(),
  description: toOptionalText(values.description),
});

interface VehicleFormProps {
  clientId: string;
  vehicle: ClientVehicle | null;
  onClose: () => void;
}

export const VehicleForm = ({
  clientId,
  vehicle,
  onClose,
}: VehicleFormProps): React.JSX.Element => {
  const form = useForm<VehicleRowValues>({
    resolver: zodResolver(vehicleRowSchema),
    defaultValues: vehicle
      ? {
          typeVehicleId: vehicle.typeVehicleId,
          brand: vehicle.brand,
          model: vehicle.model,
          plate: vehicle.plate,
          description: vehicle.description ?? '',
        }
      : EMPTY_VEHICLE_ROW,
  });
  const { data: vehicleTypes, isLoading: isLoadingVehicleTypes } =
    useGetVehicleTypes();
  const addVehicle = useAddClientVehicle(clientId);
  const updateVehicle = useUpdateClientVehicle(clientId);
  const isSaving = addVehicle.isPending || updateVehicle.isPending;

  const handleSubmit = (values: VehicleRowValues): void => {
    const payload = toVehiclePayload(values);
    if (vehicle) {
      updateVehicle.mutate({ itemId: vehicle.id, payload }, { onSuccess: onClose });
      return;
    }
    addVehicle.mutate(payload, { onSuccess: onClose });
  };

  return (
    <InlineEntityForm
      form={form}
      title={vehicle ? 'Editar vehículo' : 'Nuevo vehículo'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <CatalogSelectRowField
          name="typeVehicleId"
          label="Tipo de vehículo"
          placeholder="Tipo de vehículo"
          items={vehicleTypes}
          isLoading={isLoadingVehicleTypes}
        />
        <TextRowField name="brand" label="Marca" placeholder="Mazda, Yamaha..." />
        <TextRowField name="model" label="Modelo" placeholder="2020" />
        <TextRowField name="plate" label="Placa" placeholder="ABC123" />
        <TextRowField
          name="description"
          label="Descripción"
          placeholder="Opcional"
        />
      </div>
    </InlineEntityForm>
  );
};
