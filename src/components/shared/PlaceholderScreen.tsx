import type React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ROUTES } from '@/core/routes/paths';

/**
 * Marcador de pantalla no construida. Dice de qué mockup sale, que es lo que
 * hace falta para construirla: una pantalla en blanco sin esa referencia obliga
 * a buscarla otra vez. Se dibuja DENTRO del shell, así que llena el alto del
 * `<main>` (`min-h-full`), no el del viewport.
 */
export function PlaceholderScreen({
  titulo,
  desc,
  fuente,
}: {
  titulo: string;
  desc: string;
  /** Archivo del mockup del que se portará, relativo a la raíz del repo. */
  fuente?: string;
}): React.ReactElement {
  return (
    <div className="grid min-h-full place-items-center bg-background px-5">
      <div className="w-full max-w-md text-center">
        <h1 className="font-semibold text-2xl tracking-[var(--ls-tight)]">{titulo}</h1>
        <p className="mt-2 text-muted-foreground text-sm">{desc}</p>

        <Separator className="my-5" />

        <dl className="grid gap-2 text-left text-[13px]">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Mockup</dt>
            <dd className="truncate text-brand tabular-nums">{fuente ?? '—'}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Estado</dt>
            <dd className="text-brand">Por construir</dd>
          </div>
        </dl>

        <Button className="mt-6" render={<Link to={ROUTES.dashboard} />} variant="outline">
          <ArrowLeft />
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}
