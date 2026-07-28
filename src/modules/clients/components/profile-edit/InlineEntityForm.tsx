import { Loader2 } from 'lucide-react';
import type { FieldValues, SubmitHandler, UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';

interface InlineEntityFormProps<TValues extends FieldValues> {
  form: UseFormReturn<TValues>;
  title: string;
  isSaving: boolean;
  onSubmit: SubmitHandler<TValues>;
  onCancel: () => void;
  children: React.ReactNode;
}

/**
 * Cáscara de los formularios inline del perfil editable: borde, título,
 * Guardar (con spinner local — la pantalla nunca se bloquea) y Cancelar.
 * Enter dentro de un input envía el formulario (edición de 3 gestos, §2.1).
 */
export const InlineEntityForm = <TValues extends FieldValues>({
  form,
  title,
  isSaving,
  onSubmit,
  onCancel,
  children,
}: InlineEntityFormProps<TValues>): React.JSX.Element => (
  <Form {...form}>
    <form
      onSubmit={(event) => {
        // Reason: el perfil editable puede vivir dentro de otras vistas con
        // formularios; se corta la propagación para no dispararlos.
        event.stopPropagation();
        void form.handleSubmit(onSubmit)(event);
      }}
      className="space-y-4 rounded-lg border bg-muted/30 p-4"
    >
      <p className="text-sm font-semibold">{title}</p>
      {children}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSaving} className="min-w-28">
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
          Guardar
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </Button>
      </div>
    </form>
  </Form>
);
