import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { navigate, parseUrl, prefetch, ServerLocationContext } from '../lib/router';

/** Used while prerendering: renders the app for a given URL. */
export function StaticRouter({ url, children }: { url: string; children: ReactNode }) {
  return <ServerLocationContext.Provider value={parseUrl(url)}>{children}</ServerLocationContext.Provider>;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string; replace?: boolean };

/** <a> that changes page without reloading. Modified clicks (new tab, etc.) keep the browser default. */
export function Link({ to, replace, onClick, onPointerEnter, onFocus, target, ...props }: LinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (target && target !== '_self') return;
    const url = new URL(to, window.location.href);
    if (url.origin !== window.location.origin) return;
    event.preventDefault();
    navigate(to, { replace });
  };
  return (
    <a
      href={to}
      target={target}
      onClick={handleClick}
      // Hover / keyboard focus: the next page's code is usually ready before the click.
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        prefetch(to);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        prefetch(to);
      }}
      {...props}
    />
  );
}
