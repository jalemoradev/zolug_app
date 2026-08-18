import type React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Esqueleto de carga del sistema. Es el `Skeleton` de coss ui con la clase
 * `sk-zolug` (definida en `index.css`), que le pone el relleno `--skeleton` y el
 * pulso de 1.6s en lugar del degradado en movimiento — `base.html` prohíbe el
 * shimmer. Con `prefers-reduced-motion` queda quieto al 80%.
 *
 * No hay spinner en este sistema: toda espera se representa con un esqueleto
 * que copia la estructura del contenido que va a llegar.
 */
export function Sk({ className }: { className?: string }): React.ReactElement {
  return <Skeleton className={cn("sk-zolug rounded-sm", className)} />;
}
