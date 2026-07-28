import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { ROUTES } from '@/core/routes/paths';
import { useCreateCredit } from '@/modules/credits/hooks/useCredits';
import { useCreateClient } from '../hooks/useClients';
import { ClientBasicsCard } from '../components/ClientBasicsCard';
import { ClientContactSection } from '../components/ClientContactSection';
import { ClientCreditCard } from '../components/ClientCreditCard';
import { ClientHealthSection } from '../components/ClientHealthSection';
import { ClientJobsSection } from '../components/ClientJobsSection';
import { ClientPropertiesSection } from '../components/ClientPropertiesSection';
import { ClientResidencesSection } from '../components/ClientResidencesSection';
import { ClientVehiclesSection } from '../components/ClientVehiclesSection';
import {
  isCreditSectionFilled,
  mapFormToClientPayload,
  mapFormToCreditPayload,
} from '../schemas/createClient.mapper';
import {
  CREATE_CLIENT_DEFAULT_VALUES,
  createClientSchema,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

// Sección del acordeón que contiene cada grupo de campos con error.
const SECTION_BY_ERROR_KEY: Partial<Record<string, string>> = {
  emails: 'contact',
  phones: 'contact',
  vehicles: 'vehicles',
  properties: 'properties',
  residences: 'residences',
  jobs: 'jobs',
  health: 'health',
};

export const CreateClientScreen = (): React.JSX.Element => {
  const navigate = useNavigate();
  const createClient = useCreateClient();
  const createCredit = useCreateCredit();

  // Distinto de null cuando el cliente ya se creó pero el crédito falló:
  // el reintento solo vuelve a enviar el crédito, nunca duplica el cliente.
  const [createdClientId, setCreatedClientId] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<string[]>([]);

  const form = useForm<CreateClientFormValues>({
    resolver: zodResolver(createClientSchema),
    defaultValues: CREATE_CLIENT_DEFAULT_VALUES,
  });

  const creditValues = useWatch({ control: form.control, name: 'credit' });
  const isCreditFilled = isCreditSectionFilled(creditValues);
  const isClientLocked = createdClientId !== null;
  const isSaving = form.formState.isSubmitting;

  const submitLabel = isClientLocked
    ? 'Guardar crédito'
    : isCreditFilled
      ? 'Crear cliente y crédito'
      : 'Crear cliente';

  const onSubmit = async (values: CreateClientFormValues): Promise<void> => {
    let clientId = createdClientId;

    if (!clientId) {
      try {
        const createdClient = await createClient.mutateAsync(
          mapFormToClientPayload(values)
        );
        clientId = createdClient.id;
      } catch {
        // El hook ya mostró el toast con el mensaje del backend.
        return;
      }
    }

    if (!isCreditSectionFilled(values.credit)) {
      navigate(ROUTES.CLIENTS);
      return;
    }

    try {
      await createCredit.mutateAsync(
        mapFormToCreditPayload(values.credit, clientId)
      );
      navigate(ROUTES.CLIENTS);
    } catch {
      setCreatedClientId(clientId);
      toast.error(
        'El cliente se creó, pero el crédito falló. Corrija la sección de crédito y guarde de nuevo: los datos del cliente no se volverán a enviar.'
      );
    }
  };

  // Abre las secciones colapsadas que tengan errores para que no queden ocultos.
  const onInvalid = (errors: FieldErrors<CreateClientFormValues>): void => {
    const sectionsWithErrors = Object.keys(errors)
      .map((errorKey) => SECTION_BY_ERROR_KEY[errorKey])
      .filter((section): section is string => Boolean(section));

    if (sectionsWithErrors.length > 0) {
      setOpenSections((previous) =>
        Array.from(new Set([...previous, ...sectionsWithErrors]))
      );
    }
  };

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6 pb-12">
      <header className="flex items-start gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Volver a clientes"
          onClick={() => navigate(ROUTES.CLIENTS)}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Crear cliente
          </h1>
          <p className="text-sm text-muted-foreground">
            Solo los datos del cliente son obligatorios. El resto puede
            diligenciarse ahora o completarse después.
          </p>
        </div>
      </header>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          className="space-y-6"
          noValidate
        >
          <fieldset
            disabled={isClientLocked || isSaving}
            className="space-y-6"
          >
            <ClientBasicsCard isClientAlreadyCreated={isClientLocked} />

            <div className="rounded-xl border px-4">
              <Accordion
                type="multiple"
                value={openSections}
                onValueChange={setOpenSections}
              >
                <ClientContactSection />
                <ClientVehiclesSection />
                <ClientPropertiesSection />
                <ClientResidencesSection />
                <ClientJobsSection />
                <ClientHealthSection />
              </Accordion>
            </div>
          </fieldset>

          <fieldset disabled={isSaving}>
            <ClientCreditCard />
          </fieldset>

          <footer className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => navigate(ROUTES.CLIENTS)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              {submitLabel}
            </Button>
          </footer>
        </form>
      </Form>
    </section>
  );
};
