import { Plus } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ArrayItemShell } from './ArrayItemShell';
import { LocationFields } from './LocationFields';
import { SectionAccordionItem } from './SectionAccordionItem';
import { formatCopPreview } from '../schemas/createClient.mapper';
import {
  EMPTY_JOB_ROW,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

interface JobRowProps {
  index: number;
  onRemove: () => void;
}

const JobRow = ({ index, onRemove }: JobRowProps): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const salaryValue = useWatch({
    control: form.control,
    name: `jobs.${index}.salary`,
  });
  const salaryPreview = formatCopPreview(salaryValue);

  return (
    <ArrayItemShell title={`Trabajo ${index + 1}`} onRemove={onRemove}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name={`jobs.${index}.employerName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Empleador</FormLabel>
              <FormControl>
                <Input placeholder="Nombre de la empresa o persona" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`jobs.${index}.employerPhone`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Teléfono del empleador</FormLabel>
              <FormControl>
                <Input
                  inputMode="numeric"
                  placeholder="Entre 7 y 10 dígitos"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <LocationFields
          departmentName={`jobs.${index}.departmentId`}
          cityName={`jobs.${index}.cityId`}
        />
        <FormField
          control={form.control}
          name={`jobs.${index}.neighborhood`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Barrio</FormLabel>
              <FormControl>
                <Input placeholder="Barrio o sector" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`jobs.${index}.address`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dirección</FormLabel>
              <FormControl>
                <Input placeholder="Calle 10 # 5-23" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`jobs.${index}.salary`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Salario (COP)</FormLabel>
              <FormControl>
                <Input
                  inputMode="numeric"
                  placeholder="1300000"
                  {...field}
                />
              </FormControl>
              {salaryPreview && (
                <FormDescription>{salaryPreview}</FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </ArrayItemShell>
  );
};

export const ClientJobsSection = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const jobs = useFieldArray({ control: form.control, name: 'jobs' });

  return (
    <SectionAccordionItem
      value="jobs"
      title="Trabajos"
      badgeLabel={jobs.fields.length > 0 ? String(jobs.fields.length) : undefined}
    >
      {jobs.fields.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Sin trabajos registrados.
        </p>
      )}

      {jobs.fields.map((row, index) => (
        <JobRow
          key={row.id}
          index={index}
          onRemove={() => jobs.remove(index)}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => jobs.append(EMPTY_JOB_ROW)}
      >
        <Plus className="size-4" />
        Agregar trabajo
      </Button>
    </SectionAccordionItem>
  );
};
