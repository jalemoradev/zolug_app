import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '@/core/store/uiStore';
import { cn } from '@/lib/utils';

// Switch sol/luna del topbar (ver layout/dashboard.html). Los iconos NO se mueven:
// lo que se desliza es una pastilla de acento que se posa tras el icono activo.
export const ThemeToggle = (): React.JSX.Element => {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Cambiar tema claro/oscuro"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative block h-9 w-[72px] rounded-full border bg-surface"
    >
      <span
        className={cn(
          'absolute left-0.5 top-0.5 z-0 size-[30px] rounded-full bg-brand transition-transform duration-200',
          isDark ? 'translate-x-[36px]' : 'translate-x-0'
        )}
      />
      <Sun
        className={cn(
          'absolute left-[9px] top-1/2 z-10 size-[17px] -translate-y-1/2',
          isDark ? 'text-muted-foreground' : 'text-white'
        )}
      />
      <Moon
        className={cn(
          'absolute right-[9px] top-1/2 z-10 size-[17px] -translate-y-1/2',
          isDark ? 'text-background' : 'text-muted-foreground'
        )}
      />
    </button>
  );
};
