import { Fragment, type ImgHTMLAttributes, type Ref } from 'react';
import { imageSet, type ImageSlug } from '../lib/images';

interface ArtDirection {
  /** Media query, e.g. "(max-width: 767px) and (orientation: portrait)". */
  media: string;
  image: ImageSlug;
  sizes?: string;
}

interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height' | 'sizes'> {
  image: ImageSlug;
  /** Rendered width of the image (after object-fit: cover), as a `sizes` value. */
  sizes: string;
  /** Optional art-directed alternatives, evaluated before the default image. */
  art?: ArtDirection[];
  ref?: Ref<HTMLImageElement>;
}

/**
 * <picture> with AVIF + WebP responsive candidates. `picture` is
 * `display: contents`, so CSS written for the inner <img> keeps working.
 *
 * Lazy images default to a low fetch priority: on slow connections browsers
 * start lazy images that are a few screens away right at page load, and they
 * would otherwise share the bandwidth with the first screen (hero, fonts, CSS).
 */
export function Picture({ image, sizes, art = [], alt = '', ref, fetchPriority, ...img }: PictureProps) {
  const main = imageSet(image);
  const priority = fetchPriority ?? (img.loading === 'lazy' ? 'low' : undefined);
  return (
    <picture>
      {art.map((a) => {
        const set = imageSet(a.image);
        return (
          <Fragment key={a.media}>
            {set.avif && <source media={a.media} type="image/avif" srcSet={set.avif} sizes={a.sizes ?? sizes} />}
            <source media={a.media} type="image/webp" srcSet={set.webp} sizes={a.sizes ?? sizes} />
          </Fragment>
        );
      })}
      {main.avif && <source type="image/avif" srcSet={main.avif} sizes={sizes} />}
      <img
        ref={ref}
        src={main.src}
        srcSet={main.webp}
        sizes={sizes}
        width={main.width}
        height={main.height}
        alt={alt}
        fetchPriority={priority}
        {...img}
      />
    </picture>
  );
}
