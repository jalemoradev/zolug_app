import { useQuery } from '@tanstack/react-query';
import { managementService } from '../services/management.service';

/**
 * Cola de gestión. Un ADVISOR no envía `advisor` (el backend usa su JWT);
 * COORDINATOR o superior DEBE enviarlo (400 si falta) — por eso el caller
 * deshabilita la query hasta seleccionar un asesor (modo consulta, D4).
 */
export const useGetManagementQueue = (advisor?: string, enabled = true) =>
  useQuery({
    queryKey: ['management', 'queue', advisor ?? 'own'],
    queryFn: () => managementService.getQueue(advisor),
    enabled,
  });
