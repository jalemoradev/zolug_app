import { useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CircleCheck, Mail, ShieldCheck } from 'lucide-react';

import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { Field, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { OTPField, OTPFieldInput } from '@/components/ui/otp-field';
import { CodelabLogo } from '@/components/shared/CodelabLogo';
import { ZolugLockup } from '@/components/shared/ZolugLockup';
import { ZolugMark } from '@/components/shared/ZolugMark';
import { AVATARES } from '@/modules/auth/data/avatars';
import { ROUTES } from '@/core/routes/paths';
import { cn } from '@/lib/utils';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import {
  BotonPrimario,
  CAMPO,
  CAMPO_INPUT,
  CampoContrasena,
  EnlaceCentrado,
} from '@/modules/auth/components/auth-parts';

/* ══════════════════════════════════════════════════════════════════════
   Portado de zolug_moc/src/modules/auth/pages/Auth.tsx respetando SUS medidas.
   El LOGIN usa el API real (LoginForm → useLogin). El flujo de RECUPERAR
   contraseña es UI simulada (700ms): aún no hay backend de OTP. Se cablea
   cuando existan los endpoints de reset.
   ══════════════════════════════════════════════════════════════════════ */

type Pantalla = 'login' | 'recover' | 'done';

const REGLAS = [
  { k: 'len', texto: 'Mínimo 8 caracteres', ok: (v: string) => v.length >= 8 },
  { k: 'upper', texto: 'Al menos una mayúscula', ok: (v: string) => /[A-Z]/.test(v) },
  { k: 'lower', texto: 'Al menos una minúscula', ok: (v: string) => /[a-z]/.test(v) },
  { k: 'num', texto: 'Al menos un número', ok: (v: string) => /[0-9]/.test(v) },
  { k: 'special', texto: 'Al menos un carácter especial', ok: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

const SUBTITULOS: Record<number, string> = {
  1: 'Ingrese su correo y le enviaremos un código.',
  2: 'Escriba el código de 6 dígitos que enviamos.',
  3: 'Defina y confirme su nueva contraseña.',
};

/** Envío simulado del flujo de recuperación: no hay backend. 700 ms, como el mockup. */
function useEnvio(): { cargando: boolean; enviar: (cb: () => void) => void } {
  const [cargando, setCargando] = useState(false);
  const enviar = (cb: () => void) => {
    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      cb();
    }, 700);
  };
  return { cargando, enviar };
}

export function LoginScreen(): React.ReactElement {
  const [pantalla, setPantalla] = useState<Pantalla>('login');
  const [paso, setPaso] = useState(1);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState('');
  const envio = useEnvio();

  /**
   * Autenticación es SOLO TEMA OSCURO, como declara el mockup. Al salir se
   * restaura el tema PERSISTIDO por el ThemeProvider (que es el dueño global de
   * la clase `.dark`), no un flag local: si se restaurara "lo que había" se
   * quedaría en claro tras el login porque el efecto del provider no vuelve a
   * correr al desmontarse esta pantalla.
   */
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add('dark');
    return () => {
      const claro = localStorage.getItem('zolug-theme') === 'light';
      raiz.classList.toggle('dark', !claro);
    };
  }, []);

  const cumplidas = useMemo(() => REGLAS.map((r) => r.ok(pw)), [pw]);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cumplidas.every(Boolean)) return setError('La contraseña no cumple todos los requisitos.');
    if (pw !== pw2) return setError('Las contraseñas no coinciden.');
    setError('');
    envio.enviar(() => setPantalla('done'));
  };

  return (
    <div className="flex min-h-screen">
      {/* ═══ RAIL: isotipo arriba · ZOLUG vertical al medio · versión abajo ═══ */}
      <aside className="hidden w-16 flex-none flex-col items-center justify-between border-white/22 border-r bg-[#0b0a10] py-[22px] min-[880px]:flex">
        <Link title="Ir al inicio" to={ROUTES.dashboard}>
          <ZolugMark className="h-[30px] w-auto text-white" />
        </Link>
        <span className="rotate-180 font-semibold text-[#797787] text-sm tracking-[0.32em] [writing-mode:vertical-rl]">
          ZOLUG
        </span>
        <span className="font-medium text-[#797787] text-sm tracking-[0.06em] tabular-nums">V.5.3</span>
      </aside>

      {/* ═══ FORMULARIO ═══ */}
      <section className="grid min-w-0 flex-[1.7] place-items-center bg-[#0b0a10] px-6 py-12">
        <div className="w-full max-w-[380px] motion-safe:animate-[fade_.25s_ease]">
          {pantalla === 'login' && (
            <>
              <ZolugLockup className="h-[34px] w-auto text-white" />
              <h1 className="mt-[26px] mb-1.5 font-semibold text-2xl tracking-[-0.02em]">Iniciar sesión</h1>
              <p className="mb-[30px] text-base text-muted-foreground leading-normal">
                Ingrese sus credenciales para acceder al sistema.
              </p>

              <LoginForm />

              <EnlaceCentrado
                onClick={() => {
                  setPantalla('recover');
                  setPaso(1);
                }}
              >
                ¿Olvidó su contraseña?
              </EnlaceCentrado>
            </>
          )}

          {pantalla === 'recover' && (
            <>
              <ZolugLockup className="h-[34px] w-auto text-white" />
              <h1 className="mt-[26px] mb-1.5 font-semibold text-2xl tracking-[-0.02em]">
                Recuperar contraseña
              </h1>
              <p className="mb-[30px] text-base text-muted-foreground leading-normal">{SUBTITULOS[paso]}</p>

              {/* Las 3 barras SON el indicador de paso. La apagada se ve (#5d578e, 3.02:1)
                  para saber cuántos faltan; la cumplida en verde, la actual en acento. */}
              <div aria-label={`Paso ${paso} de 3`} className="mt-0.5 mb-6 flex gap-2.5" role="group">
                {[1, 2, 3].map((n) => (
                  <span
                    className={cn(
                      'h-1.5 flex-1 rounded-[3px] transition-colors duration-[250ms]',
                      n < paso && 'bg-[#4ea36f]',
                      n === paso && 'bg-brand',
                      n > paso && 'bg-[#5d578e]',
                    )}
                    key={n}
                  />
                ))}
              </div>

              {paso === 1 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    envio.enviar(() => setPaso(2));
                  }}
                >
                  <Field className="mb-[18px] w-full gap-2">
                    <FieldLabel className="font-medium text-base" htmlFor="mail">
                      Correo
                    </FieldLabel>
                    <InputGroup className={CAMPO}>
                      <InputGroupAddon className="ps-[13px] text-muted-foreground">
                        <Mail className="size-[18px]" />
                      </InputGroupAddon>
                      <InputGroupInput
                        className={CAMPO_INPUT}
                        id="mail"
                        placeholder="usuario@empresa.com"
                        required
                        type="email"
                      />
                    </InputGroup>
                  </Field>
                  <BotonPrimario cargando={envio.cargando} type="submit">
                    {envio.cargando ? 'Enviando…' : 'Enviar código'}
                  </BotonPrimario>
                </form>
              )}

              {paso === 2 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    envio.enviar(() => setPaso(3));
                  }}
                >
                  <Field className="mb-[22px] w-full gap-2">
                    <FieldLabel className="font-medium text-base">Código de verificación</FieldLabel>
                    <OTPField
                      aria-label="Código de verificación de 6 dígitos"
                      className="flex w-full gap-2.5"
                      length={6}
                    >
                      {Array.from({ length: 6 }, (_, i) => (
                        <OTPFieldInput
                          className="!w-auto !min-w-0 !flex-1 h-[54px] rounded-[10px] border-white/22 bg-[#1a1922] font-semibold text-xl leading-[54px] shadow-none sm:h-[54px] sm:text-xl sm:leading-[54px] dark:bg-[#1a1922]"
                          key={i}
                        />
                      ))}
                    </OTPField>
                  </Field>
                  <BotonPrimario cargando={envio.cargando} type="submit">
                    {envio.cargando ? 'Verificando…' : 'Verificar código'}
                  </BotonPrimario>
                  <EnlaceCentrado onClick={() => setPaso(1)}>Reenviar código</EnlaceCentrado>
                </form>
              )}

              {paso === 3 && (
                <form onSubmit={guardar}>
                  <CampoContrasena id="np" label="Nueva contraseña" onChange={setPw} value={pw} />

                  <ul className="mt-1 mb-[18px] grid list-none gap-[7px] p-0">
                    {REGLAS.map((r, i) => (
                      <li
                        className={cn(
                          'flex items-center gap-[9px] text-base transition-colors',
                          cumplidas[i] ? 'text-[#9fe3ba]' : 'text-muted-foreground',
                        )}
                        key={r.k}
                      >
                        {cumplidas[i] ? (
                          <CircleCheck aria-hidden="true" className="size-[15px] flex-none text-[#4ea36f]" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-block size-[14px] flex-none rounded-full border-[1.6px] border-current opacity-55"
                          />
                        )}
                        {r.texto}
                      </li>
                    ))}
                  </ul>

                  <Field className="mb-[18px] w-full gap-2">
                    <FieldLabel className="font-medium text-base" htmlFor="np2">
                      Confirmar contraseña
                    </FieldLabel>
                    <InputGroup className={CAMPO}>
                      <InputGroupAddon className="ps-[13px] text-muted-foreground">
                        <ShieldCheck className="size-[18px]" />
                      </InputGroupAddon>
                      <InputGroupInput
                        className={CAMPO_INPUT}
                        id="np2"
                        onChange={(e) => setPw2(e.target.value)}
                        placeholder="••••••••"
                        required
                        type="password"
                        value={pw2}
                      />
                    </InputGroup>
                  </Field>

                  <div className="-mt-1.5 mb-3 min-h-[1em] text-base text-destructive-foreground">
                    {error}
                  </div>

                  <BotonPrimario cargando={envio.cargando} type="submit">
                    {envio.cargando ? 'Guardando…' : 'Guardar contraseña'}
                  </BotonPrimario>
                </form>
              )}

              <div className="mt-[22px]">
                <EnlaceCentrado onClick={() => setPantalla('login')}>
                  <ArrowLeft className="size-[18px]" />
                  Volver a iniciar sesión
                </EnlaceCentrado>
              </div>
            </>
          )}

          {pantalla === 'done' && (
            <div className="text-center">
              <ZolugLockup className="mx-auto h-[34px] w-auto text-white" />
              <CircleCheck aria-hidden="true" className="mx-auto mt-[26px] mb-1 size-11 text-[#4ea36f]" />
              <h1 className="font-semibold text-2xl tracking-[-0.02em]">Contraseña actualizada</h1>
              <p className="mb-[30px] text-base text-muted-foreground leading-normal">
                Ya puede iniciar sesión con su nueva contraseña.
              </p>
              <BotonPrimario
                onClick={() => {
                  setPantalla('login');
                  setPw('');
                  setPw2('');
                  setError('');
                }}
              >
                Ir a iniciar sesión
              </BotonPrimario>
            </div>
          )}
        </div>
      </section>

      {/* ═══ PANEL DE MARCA: gradiente en 155° + halo violeta radial ═══ */}
      <aside
        className="relative hidden flex-1 place-items-center border-white/22 border-l px-8 py-12 min-[880px]:grid"
        style={{
          background: 'linear-gradient(155deg, #1c1a29 0%, #16142201 45%, #131120 100%), #14121c',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'radial-gradient(80% 55% at 72% 22%, rgba(116,116,239,.10), transparent 60%)',
          }}
        />
        <div className="relative text-center">
          <CodelabLogo className="mx-auto mb-1.5 w-[172px] text-white" />
          <p className="mt-3.5 text-base text-muted-foreground">
            zolug es un desarrollo de <b className="font-semibold text-foreground">codelab</b>.
          </p>

          <div className="mt-[30px] flex flex-col items-center gap-5">
            <div className="flex">
              {AVATARES.map((src, i) => (
                <Avatar
                  className={cn(
                    'size-[42px] border-2 border-[#1a1922] bg-[#1a1922]',
                    i > 0 && '-ml-[13px]',
                  )}
                  key={i}
                >
                  <AvatarImage alt="" src={src} />
                </Avatar>
              ))}
              <span className="-ml-[13px] grid size-[42px] place-items-center rounded-full border-2 border-[#17152a] bg-[#242235] font-semibold text-sm text-white">
                +300
              </span>
            </div>

            <div className="flex items-center gap-[26px]">
              <div className="flex flex-col items-center">
                <span className="font-bold text-[32px] leading-none tracking-[-0.01em] tabular-nums">+300</span>
                <span className="mt-[5px] text-muted-foreground text-sm">personas</span>
              </div>
              <span className="h-9 w-px bg-white/6" />
              <div className="flex flex-col items-center">
                <span className="font-bold text-[32px] leading-none tracking-[-0.01em] tabular-nums">+10</span>
                <span className="mt-[5px] text-muted-foreground text-sm">empresas</span>
              </div>
            </div>

            <p className="m-0 max-w-[250px] text-center text-muted-foreground text-sm leading-normal">
              ya trabajan con los sistemas a la medida de{' '}
              <b className="font-semibold text-foreground">codelab</b>.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
