import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useCreateCompany, useUpdateCompany } from '../hooks/useCompany';
import type {
  Company,
  CreateCompanyPayload,
} from '../types/companies.types';
import { CompanyForm } from './CompanyForm';

interface CompanyFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // null = la empresa aun no existe → modo creacion.
  company: Company | null;
}

export const CompanyFormSheet = ({
  open,
  onOpenChange,
  company,
}: CompanyFormSheetProps): React.JSX.Element => {
  const { mutate: createCompany, isPending: isCreating } = useCreateCompany();
  const { mutate: updateCompany, isPending: isUpdating } = useUpdateCompany();

  const isEditing = company !== null;
  const isPending = isCreating || isUpdating;

  const handleSubmit = (payload: CreateCompanyPayload): void => {
    if (isEditing) {
      updateCompany(
        { companyId: company.id, payload },
        { onSuccess: () => onOpenChange(false) }
      );
      return;
    }
    createCompany(payload, { onSuccess: () => onOpenChange(false) });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>
            {isEditing ? 'Editar empresa' : 'Configurar empresa'}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? 'Actualice los datos del perfil de la empresa.'
              : 'Registre los datos de la empresa. Solo se configura una vez.'}
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <CompanyForm
            company={company}
            isPending={isPending}
            submitLabel={isEditing ? 'Guardar cambios' : 'Crear empresa'}
            onSubmit={handleSubmit}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
};
