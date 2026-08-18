import { useEffect, useState } from "react";
import type React from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { TIPOS_DOCUMENTO, type Cliente, type TipoDocumento } from "@/modules/clientes/data/clientes";

/**
 * Panel lateral de cliente: sirve para crearlo y para editarlo. Es un solo
 * componente a propósito — la cabecera de 60px tiene reglas finas (los `pb-0`
 * por variante) y duplicarla en dos archivos garantiza que acaben divergiendo.
 *
 * Al **crear** se piden tipo de documento, número y nombre. Al **editar** el
 * número no se toca: identifica a la persona, y cambiarlo sería otra persona.
 */
export function PanelCliente({
  modo,
  cliente,
  onGuardar,
  disparador,
}: {
  modo: "crear" | "editar";
  /** Valores de partida. Obligatorio en modo editar. */
  cliente?: Cliente;
  onGuardar: (cliente: Cliente) => void;
  /** El control que abre el panel. */
  disparador: React.ReactElement;
}): React.ReactElement {
  const editar = modo === "editar";
  const inicial: Cliente = cliente ?? { dn: "", dt: "CC", nombre: "", telefono: "" };

  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState<Cliente>(inicial);
  const [errores, setErrores] = useState<Record<string, string>>({});

  // Cada apertura parte de los valores actuales: un formulario con restos del
  // intento anterior hace que se guarde sin querer lo que quedó escrito.
  useEffect(() => {
    if (!abierto) return;
    setBorrador(cliente ?? { dn: "", dt: "CC", nombre: "", telefono: "" });
    setErrores({});
  }, [abierto, cliente]);

  const idForm = `form-cliente-${modo}`;

  function guardar(): void {
    const fallos: Record<string, string> = {};
    if (!editar && !borrador.dn.trim()) fallos.dn = "Escriba el número de documento.";
    if (!borrador.nombre.trim()) fallos.nombre = "Escriba el nombre.";

    setErrores(fallos);
    if (Object.keys(fallos).length > 0) return;

    onGuardar({ ...borrador, dn: borrador.dn.trim(), nombre: borrador.nombre.trim() });
    setAbierto(false);
  }

  return (
    <Sheet onOpenChange={setAbierto} open={abierto}>
      <SheetTrigger render={disparador} />

      <SheetPopup side="right">
        {/* Cabecera de 60px con 20px laterales, título 18px/600 y descripción
            14px pegada debajo — la regla de base.html para toda cabecera.
            `flex-none` es obligatorio: como ítem flex se encogía a 52px. Los
            `pb-0` repetidos por variante también: la clase base de SheetHeader
            trae `p-6`, `in-[…]:pb-3` y `max-sm:pb-4`, y tailwind-merge no
            resuelve conflictos entre variantes distintas. */}
        <SheetHeader className="h-[60px] flex-none justify-center gap-0 border-b bg-muted/72 p-0 px-5 pe-12 in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pb-0 max-sm:pb-0">
          <SheetTitle className="truncate font-semibold text-lg leading-[1.25] tracking-[var(--ls-snug)]">
            {editar ? "Editar cliente" : "Crear cliente"}
          </SheetTitle>
          <SheetDescription className="mt-px truncate leading-[1.25]">
            {editar ? "Tipo de documento y nombre" : "Solo documento y nombre"}
          </SheetDescription>
        </SheetHeader>

        <SheetPanel>
          <form
            className="grid gap-4"
            id={idForm}
            // noValidate: el globo nativo del navegador corta el submit antes
            // de la validación propia, que va en español y dice qué falta.
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              guardar();
            }}
          >
            <Field>
              <FieldLabel>Tipo de documento</FieldLabel>
              <Select
                items={TIPOS_DOCUMENTO}
                onValueChange={(v: TipoDocumento | null) => {
                  if (!v) return;
                  setBorrador((b) => ({ ...b, dt: v }));
                }}
                value={borrador.dt}
              >
                <SelectTrigger aria-label="Tipo de documento">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {TIPOS_DOCUMENTO.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>

            {/* El número solo se captura al crear: identifica a la persona. */}
            {editar ? null : (
              <Field>
                <FieldLabel htmlFor="pc-documento">Número de documento</FieldLabel>
                <Input
                  aria-invalid={Boolean(errores.dn) || undefined}
                  autoComplete="off"
                  id="pc-documento"
                  inputMode="numeric"
                  onChange={(e) => setBorrador((b) => ({ ...b, dn: e.target.value }))}
                  // Sin puntos ni comas, igual que en la tabla: los separadores
                  // son formato de presentación, no parte del dato.
                  placeholder="Sin puntos ni comas"
                  value={borrador.dn}
                />
                {errores.dn ? <FieldError match>{errores.dn}</FieldError> : null}
              </Field>
            )}

            <Field>
              <FieldLabel htmlFor="pc-nombre">Nombre</FieldLabel>
              <Input
                aria-invalid={Boolean(errores.nombre) || undefined}
                autoComplete="off"
                id="pc-nombre"
                onChange={(e) => setBorrador((b) => ({ ...b, nombre: e.target.value }))}
                placeholder="Nombres y apellidos"
                value={borrador.nombre}
              />
              {errores.nombre ? <FieldError match>{errores.nombre}</FieldError> : null}
            </Field>
          </form>
        </SheetPanel>

        <SheetFooter>
          <SheetClose render={<Button variant="outline">Cancelar</Button>} />
          <Button form={idForm} type="submit">
            {editar ? "Guardar cambios" : "Crear cliente"}
          </Button>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  );
}
