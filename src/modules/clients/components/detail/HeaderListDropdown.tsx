import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HeaderListItem {
  id: string;
  /** Rol del cliente en el registro (Titular / Codeudor · Demandante / Demandado). */
  role: string;
  /** Texto secundario (banco / número de proceso). */
  label: string;
  /** Valor a la derecha (monto formateado); opcional. */
  value?: string;
}

interface HeaderListDropdownProps {
  title: string;
  items: readonly HeaderListItem[];
  emptyText: string;
}

// Dropdown del header del detalle (client_detali.html .cd-dd): lista créditos o
// procesos jurídicos. Item en línea base: rol · sub · valor. Cierra con clic
// afuera o Esc.
export const HeaderListDropdown = ({
  title,
  items,
  emptyText,
}: HeaderListDropdownProps): React.JSX.Element => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex h-[38px] items-center gap-2 whitespace-nowrap rounded-[10px] border bg-surface px-3 text-label font-medium normal-case tracking-normal text-foreground transition-colors hover:bg-elevated"
      >
        {title}
        <span className="inline-flex h-5 items-center rounded-full bg-accent px-[7px] text-label normal-case tracking-normal tabular-nums">
          {items.length}
        </span>
        <ChevronDown
          className={cn(
            'size-4 text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%+6px)] z-30 flex min-w-[280px] flex-col gap-0.5 rounded-xl border bg-elevated p-1.5">
          {items.length === 0 ? (
            <p className="px-3 py-4 text-center text-label normal-case tracking-normal text-muted-foreground">
              {emptyText}
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-baseline gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
              >
                <span className="whitespace-nowrap text-label font-semibold normal-case tracking-normal text-foreground">
                  {item.role}
                </span>
                <span className="whitespace-nowrap text-label normal-case tracking-normal text-muted-foreground">
                  {item.label}
                </span>
                {item.value && (
                  <span className="ml-auto whitespace-nowrap text-body text-foreground tabular-nums">
                    {item.value}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
