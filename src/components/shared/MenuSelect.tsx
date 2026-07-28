import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MenuSelectOption<T extends string> {
  value: T;
  label: string;
}

interface MenuSelectProps<T extends string> {
  options: readonly MenuSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  buttonClassName?: string;
  menuClassName?: string;
  /** true → el menú abre hacia arriba (p. ej. el paginador, para no recortarse). */
  opensUp?: boolean;
}

// "Dropdown del sistema" del mockup (clients.html .cl-dd): botón con chevron que
// rota + menú con opción activa en acento y check. Cierra con clic afuera o Esc.
export const MenuSelect = <T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  buttonClassName,
  menuClassName,
  opensUp = false,
}: MenuSelectProps<T>): React.JSX.Element => {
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

  const activeOption = options.find((option) => option.value === value);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={() => setIsOpen((current) => !current)}
        className={cn(
          'inline-flex cursor-pointer items-center gap-2 whitespace-nowrap bg-elevated text-foreground transition-colors',
          buttonClassName
        )}
      >
        {activeOption?.label}
        <ChevronDown
          className={cn(
            'size-4 text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            'absolute z-30 flex flex-col gap-0.5 rounded-xl border bg-elevated p-1.5',
            opensUp ? 'bottom-[calc(100%+8px)] left-0' : 'top-[calc(100%+8px)] left-0',
            menuClassName
          )}
        >
          {options.map((option) => {
            const isActive = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-[9px] text-left text-body transition-colors hover:bg-accent',
                  isActive && 'font-semibold text-brand'
                )}
              >
                {option.label}
                {isActive && <Check className="ml-auto size-4 text-brand" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
