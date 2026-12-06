import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { useReveal } from '../hooks/useReveal';

type Tag = 'section' | 'div' | 'nav' | 'aside';

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: Tag;
  threshold?: number;
  children: ReactNode;
}

/** Block whose `.reveal` / `.word-reveal` children play each time it comes into view. */
export function Reveal({ as: Component = 'section', threshold = 0.2, className = '', children, ...props }: RevealProps) {
  const [ref, revealed] = useReveal<HTMLElement>(threshold);
  return (
    <Component ref={ref as Ref<never>} className={`${className}${revealed ? ' is-revealed' : ''}`} {...props}>
      {children}
    </Component>
  );
}
