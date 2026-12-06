import type { CSSProperties, ReactNode } from 'react';
import { useTransitionLayers } from '../hooks/useTransitionLayers';
import type { Direction } from '../hooks/useAutoplay';
import './Swap.css';

interface SwapProps<T> {
  /** The active item; a change triggers the out/in transition. */
  item: T;
  render: (item: T) => ReactNode;
  /** All items: rendered invisibly in the same grid cell so the box always fits the longest one (no layout shift). */
  sizers?: readonly T[];
  /** `mask` = line rises out of a clip (headings, numbers); `fade` = soft rise (body copy). */
  variant?: 'mask' | 'fade';
  direction?: Direction;
  /** Stagger offset so related pieces (number → title → copy) move in sequence. */
  delay?: number;
  className?: string;
  as?: 'div' | 'p' | 'h2' | 'h3' | 'span';
  id?: string;
}

/** Outgoing layer is unmounted once the incoming one has finished (fade/mask delay + duration). */
const ENTER_MS = 1200;

/**
 * Stacks the outgoing and incoming versions of a piece of content in one grid
 * cell and animates between them. Shared by every auto-rotating block so the
 * motion language stays identical across the site.
 */
export function Swap<T>({
  item,
  render,
  sizers,
  variant = 'fade',
  direction = 1,
  delay = 0,
  className = '',
  as: Tag = 'div',
  id,
}: SwapProps<T>) {
  const { current, previous, version } = useTransitionLayers(item, ENTER_MS + delay);
  const style = { '--swap-delay': `${delay}ms`, '--swap-dir': direction } as CSSProperties;

  return (
    <Tag id={id} className={`swap swap--${variant} ${className}`} style={style}>
      {sizers?.map((sizer, i) => (
        <span key={`s${i}`} className="swap__sizer" aria-hidden="true">
          {render(sizer)}
        </span>
      ))}
      {previous !== null && (
        <span key={`p${version}`} className="swap__layer is-leaving" aria-hidden="true">
          <span className="swap__inner">{render(previous)}</span>
        </span>
      )}
      <span key={`c${version}`} className={`swap__layer${version > 0 ? ' is-entering' : ''}`}>
        <span className="swap__inner">{render(current)}</span>
      </span>
    </Tag>
  );
}
