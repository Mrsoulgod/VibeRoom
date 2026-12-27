import { useEffect, useRef } from 'react';

interface TurnstileWidgetProps {
  onToken: (token: string) => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      remove: (id: string) => void;
    };
  }
}

const SITE_KEY =
  (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) ?? '1x00000000000000000000AA';

export function TurnstileWidget({ onToken }: TurnstileWidgetProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Dev/test sitekey bypass fallback if script is blocked offline
    if (SITE_KEY.startsWith('1x0000')) {
      onToken('XXXX.DUMMY.TOKEN.XXXX');
    }

    const existing = document.querySelector('script[data-turnstile="1"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = '1';
      document.head.appendChild(script);
    }

    let widgetId: string | undefined;
    const timer = window.setInterval(() => {
      if (window.turnstile && ref.current) {
        window.clearInterval(timer);
        widgetId = window.turnstile.render(ref.current, {
          sitekey: SITE_KEY,
          theme: 'dark',
          callback: (tok: string) => onToken(tok),
        });
      }
    }, 250);

    return () => {
      window.clearInterval(timer);
      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [onToken]);

  return <div ref={ref} className="min-h-[65px]" />;
}
