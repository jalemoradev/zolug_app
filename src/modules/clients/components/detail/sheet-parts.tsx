import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// ── Piezas de los bottom sheets por dominio (client_detali.html .bs-*) ──

// Celdas de la tabla del sheet.
export const SHEET_TH =
  'whitespace-nowrap border-b border-hair px-3.5 py-2.5 text-left text-label uppercase text-muted-foreground';
export const SHEET_TD =
  'border-b border-hair px-3.5 py-[11px] text-body align-middle';
// Columna de control: alineada a la derecha, ancho mínimo.
export const SHEET_C = 'w-[1%] whitespace-nowrap text-right';
// Primera columna de controles: divisor izquierdo (.bs-cf).
export const SHEET_CF = 'border-l border-hair pl-5';

// Switch "en uso" (booleano por registro) — 42×24, distinto del radio.
export const MarkSwitch = ({
  checked,
  onToggle,
  ariaLabel,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
}): React.JSX.Element => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={onToggle}
    className={cn(
      'relative h-6 w-[42px] flex-none rounded-full border transition-colors',
      checked ? 'border-brand bg-brand' : 'bg-background'
    )}
  >
    <span
      className={cn(
        'absolute left-[2px] top-[2px] size-[18px] rounded-full transition-transform duration-200',
        checked ? 'translate-x-[18px] bg-white' : 'bg-muted-foreground'
      )}
    />
  </button>
);

// Radio "principal / actual / activo / vigente" (selección única) — dot + texto:
// muestra el label cuando está marcado y "Marcar" cuando no (.bs-mark del mockup).
export const MarkFlag = ({
  checked,
  flagLabel,
  onSelect,
}: {
  checked: boolean;
  flagLabel: string;
  onSelect: () => void;
}): React.JSX.Element => (
  <button
    type="button"
    role="radio"
    aria-checked={checked}
    aria-label={checked ? flagLabel : `Marcar como ${flagLabel.toLowerCase()}`}
    disabled={checked}
    onClick={onSelect}
    className={cn(
      'group inline-flex items-center gap-2 text-label font-medium normal-case tracking-normal transition-colors',
      checked
        ? 'text-brand'
        : 'cursor-pointer text-muted-foreground hover:text-foreground'
    )}
  >
    <span
      className={cn(
        'grid size-[18px] flex-none place-items-center rounded-full border-2 transition-colors',
        checked ? 'border-brand' : 'group-hover:border-muted-foreground'
      )}
    >
      <span
        className={cn(
          'size-2 rounded-full transition-transform',
          checked ? 'scale-100 bg-brand' : 'scale-0'
        )}
      />
    </span>
    {checked ? flagLabel : 'Marcar'}
  </button>
);

export interface AddFormField {
  name: string;
  label: string;
  type?: 'text' | 'tel' | 'email' | 'number';
  required?: boolean;
}

interface AddRecordFormProps {
  fields: readonly AddFormField[];
  onSave: (values: Record<string, string>) => void;
  onCancel: () => void;
}

// Formulario de alta (.bs-form): panel sobre fondo de página, grilla auto-fit,
// foco al primer campo, validación del obligatorio, acciones a la derecha.
export const AddRecordForm = ({
  fields,
  onSave,
  onCancel,
}: AddRecordFormProps): React.JSX.Element => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const handleSubmit = (event: React.FormEvent): void => {
    event.preventDefault();
    const missing = fields.find(
      (field) => field.required && !values[field.name]?.trim()
    );
    if (missing) {
      setError(`Escriba ${missing.label.toLowerCase()}.`);
      return;
    }
    onSave(values);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4 gap-y-3.5 rounded-[14px] border bg-background p-[18px]"
    >
      {fields.map((field, index) => (
        <div key={field.name} className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor={`add-${field.name}`}
            className="text-label uppercase text-muted-foreground"
          >
            {field.label}
          </label>
          <input
            id={`add-${field.name}`}
            ref={index === 0 ? firstInputRef : undefined}
            type={field.type ?? 'text'}
            placeholder={field.label}
            required={field.required}
            value={values[field.name] ?? ''}
            onChange={(event) => {
              setError(null);
              setValues((current) => ({
                ...current,
                [field.name]: event.target.value,
              }));
            }}
            className="h-[42px] w-full rounded-[10px] border bg-elevated px-3 text-body text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
          />
        </div>
      ))}

      {error && (
        <p className="col-span-full m-0 text-label normal-case tracking-normal text-destructive">
          {error}
        </p>
      )}

      <div className="col-span-full flex justify-end gap-2.5 pt-0.5">
        <button
          type="submit"
          className="inline-flex h-[38px] items-center gap-2 rounded-[10px] bg-primary px-4 text-label font-medium normal-case tracking-normal text-white transition-[filter] hover:brightness-108"
        >
          Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-[38px] items-center rounded-[10px] border bg-transparent px-4 text-label font-medium normal-case tracking-normal text-foreground transition-colors hover:bg-accent"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};
