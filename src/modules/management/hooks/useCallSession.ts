import { useCallback, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { managementService } from '../services/management.service';
import type {
  EndCallPayload,
  ManagementCall,
} from '../types/management.types';

// El 409 de POST /calls adjunta la llamada abierta en `data` (ver
// http-exception.filter del backend) para que el front la retome.
type StartCallConflictBody = ApiError & { data?: ManagementCall };

interface UseCallSessionOptions {
  /** Se invoca al retomar una llamada abierta (409 o recarga de página). */
  onResumed?: (call: ManagementCall) => void;
}

interface UseCallSessionResult {
  activeCall: ManagementCall | null;
  isStarting: boolean;
  isEnding: boolean;
  startCall: (operation: string) => void;
  endCall: (payload: EndCallPayload, onEnded?: () => void) => void;
  resumeOpenCall: (operation: string) => Promise<void>;
}

/**
 * Ciclo de vida de la llamada del asesor: iniciar (retomando la abierta si el
 * backend responde 409), terminar con tipificación, y retoma tras recarga.
 */
export const useCallSession = ({
  onResumed,
}: UseCallSessionOptions = {}): UseCallSessionResult => {
  const queryClient = useQueryClient();
  const [activeCall, setActiveCall] = useState<ManagementCall | null>(null);

  const startMutation = useMutation({
    mutationFn: managementService.startCall,
    onSuccess: (call) => {
      setActiveCall(call);
    },
    onError: (error: AxiosError<StartCallConflictBody>) => {
      const openCall =
        error.response?.status === 409 ? error.response.data?.data : undefined;
      if (openCall) {
        // Principio 5: nunca estados huérfanos — la llamada abierta se retoma
        // con el cronómetro corriendo desde su startedAt.
        setActiveCall(openCall);
        onResumed?.(openCall);
        toast.info('Retomaste tu llamada en curso');
        return;
      }
      toast.error(
        error.response?.data?.message ?? 'Error al iniciar la llamada'
      );
    },
  });

  const endMutation = useMutation({
    mutationFn: ({
      callId,
      payload,
    }: {
      callId: string;
      payload: EndCallPayload;
    }) => managementService.endCall(callId, payload),
    onSuccess: () => {
      setActiveCall(null);
      // La cola refleja lastCall del crédito recién gestionado.
      void queryClient.invalidateQueries({ queryKey: ['management', 'queue'] });
      toast.success('Llamada terminada');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.message ?? 'Error al terminar la llamada'
      );
    },
  });

  const startCall = useCallback(
    (operation: string) => startMutation.mutate(operation),
    [startMutation]
  );

  const endCall = useCallback(
    (payload: EndCallPayload, onEnded?: () => void) => {
      if (!activeCall) return;
      endMutation.mutate(
        { callId: activeCall.id, payload },
        { onSuccess: () => onEnded?.() }
      );
    },
    [activeCall, endMutation]
  );

  const resumeOpenCall = useCallback(
    async (operation: string) => {
      try {
        const openCall = await managementService.getOpenCall(operation);
        if (openCall) {
          setActiveCall(openCall);
          onResumed?.(openCall);
          toast.info('Tienes una llamada en curso — se retomó el cronómetro');
        }
      } catch {
        // Reason: si la consulta falla, "Iniciar llamada" hará el POST y el
        // 409 retomará la llamada igual. No hay estado que perder.
      }
    },
    [onResumed]
  );

  return {
    activeCall,
    isStarting: startMutation.isPending,
    isEnding: endMutation.isPending,
    startCall,
    endCall,
    resumeOpenCall,
  };
};
