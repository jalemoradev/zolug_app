import { useCallback, useEffect, useRef, useState } from 'react';
import { PhoneCall, SearchX } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/modules/auth/hooks/useMe';
import { ClientSummaryCards } from '@/modules/clients/components/summary/ClientSummaryCards';
import { useGetCreditClient } from '@/modules/credits/hooks/useCredits';
import { AdvisorPicker } from '../components/AdvisorPicker';
import { CallControls } from '../components/CallControls';
import { CreditHero } from '../components/CreditHero';
import { QueueHeader } from '../components/QueueHeader';
import { TypificationSheet } from '../components/TypificationSheet';
import { useCallSession } from '../hooks/useCallSession';
import { useCallTimer } from '../hooks/useCallTimer';
import { useGetManagementQueue } from '../hooks/useManagementQueue';
import type {
  EndCallPayload,
  ManagementCall,
} from '../types/management.types';

interface QueueMessageProps {
  title: string;
  description: string;
  isDestructive?: boolean;
}

const QueueMessage = ({
  title,
  description,
  isDestructive = false,
}: QueueMessageProps): React.JSX.Element => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed px-6 py-24 text-center">
    {isDestructive ? (
      <SearchX aria-hidden="true" className="size-8 text-destructive" />
    ) : (
      <PhoneCall aria-hidden="true" className="size-8 text-muted-foreground" />
    )}
    <p className="text-sm font-medium">{title}</p>
    <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
  </div>
);

const QueueSkeleton = (): React.JSX.Element => (
  <div className="space-y-4">
    <Skeleton className="h-16 w-full motion-reduce:animate-none" />
    <Skeleton className="h-56 w-full motion-reduce:animate-none" />
    <Skeleton className="h-40 w-full motion-reduce:animate-none" />
  </div>
);

/**
 * Workspace de llamadas del asesor (F2 §2): un crédito por pantalla, cola
 * ordenada por vencimiento, llamada con cronómetro del servidor y
 * tipificación al terminar. COORDINATOR+ entra en modo consulta (D4).
 */
export const ManagementScreen = (): React.JSX.Element => {
  const { data: currentUser } = useMe();
  const isAdvisor = currentUser?.userType === 'ADVISOR';

  // Modo consulta: el backend exige ?advisor= para COORDINATOR o superior.
  const [advisorFilter, setAdvisorFilter] = useState('');
  const isQueueEnabled = isAdvisor || Boolean(advisorFilter);
  const queueQuery = useGetManagementQueue(
    isAdvisor ? undefined : advisorFilter || undefined,
    isQueueEnabled
  );

  const items = queueQuery.data?.items ?? [];
  const total = items.length;
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Posición en la cola: arranca en suggestedIndex una vez por cola cargada.
  const [currentIndex, setCurrentIndex] = useState(0);
  const initializedQueueKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!queueQuery.data) return;
    const queueKey = isAdvisor ? 'own' : advisorFilter;
    if (initializedQueueKeyRef.current === queueKey) return;
    initializedQueueKeyRef.current = queueKey;
    setCurrentIndex(queueQuery.data.suggestedIndex);
  }, [queueQuery.data, isAdvisor, advisorFilter]);

  const safeIndex = total > 0 ? Math.min(currentIndex, total - 1) : 0;
  const currentItem = items[safeIndex];
  const currentItemRef = useRef(currentItem);
  currentItemRef.current = currentItem;

  // Al retomar una llamada abierta, saltar al crédito que la tiene.
  const handleResumed = useCallback((call: ManagementCall) => {
    const resumedIndex = itemsRef.current.findIndex(
      (item) => item.operation === call.operation
    );
    if (resumedIndex >= 0) setCurrentIndex(resumedIndex);
  }, []);

  const { activeCall, isStarting, isEnding, startCall, endCall, resumeOpenCall } =
    useCallSession({ onResumed: handleResumed });
  const { elapsedLabel } = useCallTimer(activeCall?.startedAt ?? null);
  const [isTypificationOpen, setIsTypificationOpen] = useState(false);

  // Principio 5: si la página se recarga con una llamada abierta (lastCall
  // con endedAt null), retomarla con el cronómetro corriendo.
  const resumeAttemptedRef = useRef(false);
  useEffect(() => {
    if (!isAdvisor || activeCall || !queueQuery.data) return;
    if (resumeAttemptedRef.current) return;
    const openIndex = queueQuery.data.items.findIndex(
      (item) => item.lastCall !== null && item.lastCall.endedAt === null
    );
    if (openIndex < 0) return;
    resumeAttemptedRef.current = true;
    setCurrentIndex(openIndex);
    void resumeOpenCall(queueQuery.data.items[openIndex].operation);
  }, [isAdvisor, activeCall, queueQuery.data, resumeOpenCall]);

  const clientQuery = useGetCreditClient(currentItem?.operation ?? '');

  const handleNext = useCallback(() => {
    if (activeCall) {
      toast.warning('Tienes una llamada en curso — termínala primero');
      return;
    }
    const queueSize = itemsRef.current.length;
    if (queueSize === 0) return;
    setCurrentIndex((previousIndex) => (previousIndex + 1) % queueSize);
  }, [activeCall]);

  const handleToggleCall = useCallback(() => {
    if (activeCall) {
      setIsTypificationOpen(true);
      return;
    }
    const item = currentItemRef.current;
    if (item) startCall(item.operation);
  }, [activeCall, startCall]);

  // Atajos §2.5: Alt+N (siguiente) y Alt+L (iniciar/terminar). Refs para
  // mantener un solo listener estable.
  const handleNextRef = useRef(handleNext);
  handleNextRef.current = handleNext;
  const handleToggleCallRef = useRef(handleToggleCall);
  handleToggleCallRef.current = handleToggleCall;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (!event.altKey || event.ctrlKey || event.metaKey) return;
      const pressedKey = event.key.toLowerCase();
      if (pressedKey === 'n') {
        event.preventDefault();
        handleNextRef.current();
      } else if (pressedKey === 'l' && isAdvisor) {
        event.preventDefault();
        handleToggleCallRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAdvisor]);

  const handleSaveTypification = (payload: EndCallPayload): void => {
    endCall(payload, () => setIsTypificationOpen(false));
  };

  const handleAdvisorChange = (advisor: string): void => {
    setAdvisorFilter(advisor);
    setCurrentIndex(0);
  };

  // ── Modo consulta sin asesor elegido ──
  if (!isAdvisor && !advisorFilter) {
    return (
      <section className="space-y-4">
        <header>
          <h1 className="text-2xl font-semibold">Gestión — modo consulta</h1>
          <p className="text-sm text-muted-foreground">
            Selecciona un asesor para revisar su cola de gestión.
          </p>
        </header>
        <AdvisorPicker value={advisorFilter} onValueChange={handleAdvisorChange} />
      </section>
    );
  }

  if (queueQuery.isLoading) {
    return (
      <section>
        <QueueSkeleton />
      </section>
    );
  }

  if (queueQuery.isError) {
    return (
      <section>
        <QueueMessage
          isDestructive
          title="No se pudo cargar la cola de gestión"
          description="Ocurrió un error al consultar la cola. Intenta de nuevo en unos segundos."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <QueueHeader
        position={safeIndex + 1}
        total={total}
        elapsedLabel={elapsedLabel}
        isCallActive={Boolean(activeCall)}
        onNext={handleNext}
        isNextDisabled={total === 0}
      />

      {/* Anuncia el cambio de crédito sin narrar el cronómetro (§2.5). */}
      <p aria-live="polite" className="sr-only">
        {currentItem
          ? `Crédito ${safeIndex + 1} de ${total}: ${currentItem.holder.fullName}`
          : 'Cola de gestión vacía'}
      </p>

      {!isAdvisor ? (
        <AdvisorPicker value={advisorFilter} onValueChange={handleAdvisorChange} />
      ) : null}

      {total === 0 || !currentItem ? (
        <QueueMessage
          title={
            isAdvisor
              ? 'No tienes créditos asignados'
              : 'Este asesor no tiene créditos asignados'
          }
          description="Cuando el coordinador asigne créditos, aparecerán aquí ordenados por fecha de vencimiento."
        />
      ) : (
        <>
          <CreditHero
            item={currentItem}
            phones={clientQuery.data?.phones}
            isLoadingPhones={clientQuery.isLoading}
            isOwnQueue={isAdvisor}
          />

          {isAdvisor ? (
            <CallControls
              isCallActive={Boolean(activeCall)}
              isBusy={isStarting || isEnding}
              onStart={handleToggleCall}
              onEnd={handleToggleCall}
            />
          ) : null}

          {clientQuery.isLoading ? (
            <Skeleton className="h-64 w-full motion-reduce:animate-none" />
          ) : null}
          {clientQuery.data ? (
            <ClientSummaryCards
              client={clientQuery.data}
              editable={isAdvisor}
            />
          ) : null}
          {clientQuery.isError ? (
            <QueueMessage
              isDestructive
              title="No se pudo cargar el perfil del cliente"
              description="Ocurrió un error al consultar el perfil del titular. Intenta de nuevo en unos segundos."
            />
          ) : null}
        </>
      )}

      <TypificationSheet
        open={isTypificationOpen}
        onOpenChange={setIsTypificationOpen}
        isSaving={isEnding}
        onSave={handleSaveTypification}
      />
    </section>
  );
};
