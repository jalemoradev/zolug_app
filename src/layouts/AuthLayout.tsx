import { Outlet } from 'react-router';
import { LogoMark } from '@/components/shared/Logo';
import { CodelabLogo } from '@/components/shared/CodelabLogo';

// Auth split-screen, fiel a modules/auth/auth.html: rail 64px + panel de formulario
// (flex 1.7) + panel de marca (flex 1). El mockup es TEMA OSCURO ÚNICAMENTE, por eso
// el wrapper fuerza la clase `dark` y usa los fondos exactos (#0b0a10) del mockup.
export const AuthLayout = (): React.JSX.Element => {
  return (
    <div className="dark flex min-h-screen bg-[#0b0a10] text-foreground">
      {/* rail: isotipo arriba · "ZOLUG" vertical al medio · versión abajo */}
      <aside className="flex w-16 flex-none flex-col items-center justify-between border-r bg-[#0b0a10] py-[22px] max-[880px]:hidden">
        <LogoMark className="h-[30px] w-auto text-white" />
        {/* #797787 = 4.51:1 sobre #0b0a10 (nota del mockup) */}
        <span className="rotate-180 text-label font-semibold tracking-[0.32em] text-[#797787] [writing-mode:vertical-rl]">
          ZOLUG
        </span>
        <span className="text-label font-medium tracking-[0.06em] text-[#797787]">
          V.0.1
        </span>
      </aside>

      {/* panel de formulario */}
      <main className="grid flex-[1.7] place-items-center bg-[#0b0a10] px-6 py-12">
        <div className="w-full max-w-[380px]">
          <Outlet />
        </div>
      </main>

      {/* panel de marca (decorativo) */}
      <section className="relative hidden flex-1 place-items-center border-l bg-[linear-gradient(155deg,#1c1a29_0%,#16142201_45%,#131120_100%),#14121c] px-8 py-12 min-[880px]:grid">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_55%_at_72%_22%,rgba(116,116,239,.10),transparent_60%)]"
        />
        <div className="relative z-10 text-center">
          <CodelabLogo className="mx-auto mb-1.5 w-[172px] text-foreground" />
          <p className="mt-3.5 text-body text-muted-foreground">
            zolug es un desarrollo de{' '}
            <b className="font-semibold text-foreground">codelab</b>.
          </p>
          <div className="mt-[30px] flex flex-col items-center gap-5">
            <div className="flex items-center gap-[26px]">
              <div className="flex flex-col items-center">
                <span className="text-display-xl leading-none">+300</span>
                <span className="mt-[5px] text-caption text-muted-foreground">
                  personas
                </span>
              </div>
              <span aria-hidden className="h-9 w-px bg-hair" />
              <div className="flex flex-col items-center">
                <span className="text-display-xl leading-none">+10</span>
                <span className="mt-[5px] text-caption text-muted-foreground">
                  empresas
                </span>
              </div>
            </div>
            <p className="max-w-[250px] text-caption leading-normal text-muted-foreground">
              ya trabajan con los sistemas a la medida de{' '}
              <b className="font-semibold text-foreground">codelab</b>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
