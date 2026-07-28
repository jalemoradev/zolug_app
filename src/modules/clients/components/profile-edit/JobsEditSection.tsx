import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  useAddClientJob,
  useUpdateClientJob,
} from '../../hooks/useClientSatellites';
import {
  EMPTY_JOB_ROW,
  jobRowSchema,
  type JobRowValues,
} from '../../schemas/createClient.schema';
import type { ClientJob, CreateClientJob } from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import { LocationRowFields, TextRowField } from './RowFormFields';

const toJobPayload = (values: JobRowValues): CreateClientJob => ({
  departmentId: values.departmentId,
  cityId: values.cityId,
  neighborhood: values.neighborhood.trim(),
  address: values.address.trim(),
  employerName: values.employerName.trim(),
  employerPhone: values.employerPhone,
  salary: Number(values.salary),
});

interface JobFormProps {
  clientId: string;
  job: ClientJob | null;
  onClose: () => void;
}

export const JobForm = ({ clientId, job, onClose }: JobFormProps): React.JSX.Element => {
  const form = useForm<JobRowValues>({
    resolver: zodResolver(jobRowSchema),
    defaultValues: job
      ? {
          departmentId: job.departmentId,
          cityId: job.cityId,
          neighborhood: job.neighborhood,
          address: job.address,
          employerName: job.employerName,
          employerPhone: job.employerPhone,
          salary: String(job.salary),
        }
      : EMPTY_JOB_ROW,
  });
  const addJob = useAddClientJob(clientId);
  const updateJob = useUpdateClientJob(clientId);
  const isSaving = addJob.isPending || updateJob.isPending;

  const handleSubmit = (values: JobRowValues): void => {
    const payload = toJobPayload(values);
    if (job) {
      updateJob.mutate({ itemId: job.id, payload }, { onSuccess: onClose });
      return;
    }
    addJob.mutate(payload, { onSuccess: onClose });
  };

  return (
    <InlineEntityForm
      form={form}
      title={job ? 'Editar trabajo' : 'Nuevo trabajo'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextRowField
          name="employerName"
          label="Empleador"
          placeholder="Nombre de la empresa"
        />
        <TextRowField
          name="employerPhone"
          label="Teléfono del empleador"
          placeholder="Entre 7 y 10 dígitos"
          inputMode="numeric"
        />
        <TextRowField
          name="salary"
          label="Salario"
          placeholder="Salario mensual"
          inputMode="decimal"
        />
        <LocationRowFields />
        <TextRowField name="neighborhood" label="Barrio" placeholder="Barrio" />
        <TextRowField name="address" label="Dirección" placeholder="Dirección" />
      </div>
    </InlineEntityForm>
  );
};
