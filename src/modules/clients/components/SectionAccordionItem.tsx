import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

interface SectionAccordionItemProps {
  value: string;
  title: string;
  /** Se muestra como badge junto al título cuando la sección tiene datos. */
  badgeLabel?: string;
  children: React.ReactNode;
}

/**
 * Ítem de acordeón para las secciones opcionales del formulario de cliente.
 * El badge permite al operador ver qué secciones diligenció sin abrirlas.
 */
export const SectionAccordionItem = ({
  value,
  title,
  badgeLabel,
  children,
}: SectionAccordionItemProps): React.JSX.Element => (
  <AccordionItem value={value}>
    <AccordionTrigger className="text-sm font-semibold hover:no-underline">
      <span className="flex items-center gap-2">
        {title}
        {badgeLabel ? (
          <Badge variant="secondary" className="font-medium">
            {badgeLabel}
          </Badge>
        ) : null}
      </span>
    </AccordionTrigger>
    <AccordionContent className="space-y-4 px-1 pt-1">
      {children}
    </AccordionContent>
  </AccordionItem>
);
