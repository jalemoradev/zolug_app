import { useCallback, useState } from 'react';
import type { Credit } from '../types/credits.types';

interface CreditSelectionState {
  /** Operations seleccionadas. Sobrevive al cambio de página. */
  operations: Set<string>;
  // Reason: subconjunto de operations que YA tenían asesor al seleccionarse.
  // Permite avisar en el Sheet que la asignación será una reasignación,
  // sin necesitar en memoria los créditos de otras páginas.
  previouslyAssigned: Set<string>;
}

const EMPTY_SELECTION: CreditSelectionState = {
  operations: new Set<string>(),
  previouslyAssigned: new Set<string>(),
};

export const useCreditSelection = () => {
  const [selection, setSelection] =
    useState<CreditSelectionState>(EMPTY_SELECTION);

  const toggleCredit = useCallback((credit: Credit): void => {
    setSelection((current) => {
      const operations = new Set(current.operations);
      const previouslyAssigned = new Set(current.previouslyAssigned);

      if (operations.has(credit.operation)) {
        operations.delete(credit.operation);
        previouslyAssigned.delete(credit.operation);
      } else {
        operations.add(credit.operation);
        if (credit.assignment) {
          previouslyAssigned.add(credit.operation);
        }
      }

      return { operations, previouslyAssigned };
    });
  }, []);

  const togglePage = useCallback(
    (pageCredits: Credit[], shouldSelect: boolean): void => {
      setSelection((current) => {
        const operations = new Set(current.operations);
        const previouslyAssigned = new Set(current.previouslyAssigned);

        for (const credit of pageCredits) {
          if (shouldSelect) {
            operations.add(credit.operation);
            if (credit.assignment) {
              previouslyAssigned.add(credit.operation);
            }
          } else {
            operations.delete(credit.operation);
            previouslyAssigned.delete(credit.operation);
          }
        }

        return { operations, previouslyAssigned };
      });
    },
    []
  );

  const clearSelection = useCallback((): void => {
    setSelection(EMPTY_SELECTION);
  }, []);

  return {
    selectedOperations: selection.operations,
    reassignCount: selection.previouslyAssigned.size,
    toggleCredit,
    togglePage,
    clearSelection,
  };
};
