import { Toaster as Sonner, type ToasterProps } from 'sonner';

import { useUiStore } from '@/core/store/uiStore';

const Toaster = ({ ...props }: ToasterProps): React.JSX.Element => {
  const theme = useUiStore((state) => state.theme);

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
