import { useState } from 'react';
import type React from 'react';
import { Eye, EyeOff, Lock, LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';

/* ══════════════════════════════════════════════════════════════════════
   Piezas compartidas del módulo auth, portadas de zolug_moc/…/auth/pages/Auth.tsx
   respetando SUS medidas: campos 46px de alto, radio 10px, texto 16px, borde
   al 22%, fondo #1a1922 (dark-only). No inventar tamaños nuevos.
   ══════════════════════════════════════════════════════════════════════ */

/** Clases comunes de campo: 46px de alto, radio 10px, texto 16px, borde al 22%. */
export const CAMPO =
  'h-[46px] rounded-[10px] border-white/22 bg-[#1a1922] text-base shadow-none ' +
  'has-[input:focus-visible]:border-brand has-[input:focus-visible]:ring-[3px] ' +
  'has-[input:focus-visible]:ring-brand/18 dark:bg-[#1a1922]';
export const CAMPO_INPUT = 'text-base placeholder:text-[#82818d]';

export function BotonPrimario({
  children,
  cargando,
  ...props
}: React.ComponentProps<typeof Button> & { cargando?: boolean }): React.ReactElement {
  return (
    <Button
      // sm:h-[46px] es obligatorio: la clase base de Button trae `h-9 sm:h-8`, y
      // tailwind-merge no ve conflicto entre `sm:h-8` y `h-[46px]` (variantes distintas).
      className="mt-1.5 h-[46px] w-full gap-[9px] rounded-[10px] bg-[#ededf0] font-semibold text-[#111014] text-base hover:bg-[#ededf0] hover:brightness-[1.06] disabled:opacity-70 sm:h-[46px] sm:text-base"
      disabled={cargando}
      {...props}
    >
      {cargando && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
      {children}
    </Button>
  );
}

export function EnlaceCentrado({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}): React.ReactElement {
  return (
    <div className="mt-[18px] text-center">
      <Button
        className="h-auto gap-2 p-0 font-normal text-base text-muted-foreground no-underline hover:text-foreground hover:no-underline"
        onClick={onClick}
        variant="link"
      >
        {children}
      </Button>
    </div>
  );
}

export function CampoContrasena({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}): React.ReactElement {
  const [visible, setVisible] = useState(false);
  return (
    <Field className="mb-[18px] w-full gap-2">
      <FieldLabel className="font-medium text-base" htmlFor={id}>
        {label}
      </FieldLabel>
      <InputGroup className={CAMPO}>
        <InputGroupAddon className="ps-[13px] text-muted-foreground">
          <Lock className="size-[18px]" />
        </InputGroupAddon>
        <InputGroupInput
          autoComplete="new-password"
          className={CAMPO_INPUT}
          id={id}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          required
          type={visible ? 'text' : 'password'}
          value={value}
        />
        <InputGroupAddon align="inline-end">
          <Button
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="size-[34px] rounded-lg text-muted-foreground hover:text-foreground sm:size-[34px]"
            onClick={() => setVisible((v) => !v)}
            size="icon"
            type="button"
            variant="ghost"
          >
            {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
