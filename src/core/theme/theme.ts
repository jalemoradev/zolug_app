import { useUiStore, type Theme } from '@/core/store/uiStore';

// El tema oscuro es la clase .dark en <html> (nativo de shadcn). Este módulo es el
// ÚNICO que toca el DOM para el tema: sincroniza uiStore → documentElement.
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

const resolveTheme = (theme: Theme): 'light' | 'dark' =>
  theme === 'system' ? (prefersDark.matches ? 'dark' : 'light') : theme;

export const applyTheme = (theme: Theme): void => {
  const effective = resolveTheme(theme);
  document.documentElement.classList.toggle('dark', effective === 'dark');
  document.documentElement.style.colorScheme = effective;
};

// Se llama una sola vez en main.tsx, antes del render, para evitar el parpadeo.
export const initTheme = (): void => {
  applyTheme(useUiStore.getState().theme);
  useUiStore.subscribe((state) => applyTheme(state.theme));
  prefersDark.addEventListener('change', () =>
    applyTheme(useUiStore.getState().theme)
  );
};
