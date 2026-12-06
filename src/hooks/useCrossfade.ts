import { useCallback, useState, type AnimationEvent, type SyntheticEvent } from 'react';

interface Layer<T> {
  item: T;
  id: number;
  /** Image loaded and decoded: the layer may start its entrance. */
  ready: boolean;
}

export type LayerState = 'idle' | 'pending' | 'entering' | 'leaving';

/**
 * Image crossfade without blank frames (Services picture, Projects background).
 *
 * A new item is stacked on top but stays invisible ("pending") until its image
 * has loaded and decoded. Only then does it animate in, and the layers below
 * are removed when that entrance animation ends — never before the new image
 * is on screen, whatever the network speed.
 */
export function useCrossfade<T extends { id: string }>(item: T) {
  const [layers, setLayers] = useState<Layer<T>[]>(() => [{ item, id: 0, ready: true }]);
  const top = layers[layers.length - 1];

  // New item: push a layer during render (React's "adjust state on prop change" pattern).
  if (top.item.id !== item.id) {
    setLayers([...layers, { item, id: top.id + 1, ready: false }]);
  }

  const markReady = useCallback((id: number) => {
    setLayers((current) => current.map((layer) => (layer.id === id && !layer.ready ? { ...layer, ready: true } : layer)));
  }, []);

  const settle = useCallback((id: number) => {
    setLayers((current) => {
      const index = current.findIndex((layer) => layer.id === id);
      return index > 0 ? current.slice(index) : current;
    });
  }, []);

  const topLayer = layers[layers.length - 1];

  return layers.map((layer) => {
    const isTop = layer === topLayer;
    const state: LayerState =
      layers.length === 1 ? 'idle' : !layer.ready ? 'pending' : isTop ? 'entering' : topLayer.ready ? 'leaving' : 'idle';
    return {
      item: layer.item,
      key: `${layer.item.id}-${layer.id}`,
      state,
      /** Spread on the <img>: marks the layer ready once the image is decoded. */
      imageProps: {
        onLoad: (event: SyntheticEvent<HTMLImageElement>) => {
          event.currentTarget
            .decode()
            .catch(() => undefined)
            .then(() => markReady(layer.id));
        },
        onError: () => markReady(layer.id),
      },
      /** Spread on the element that runs the entrance animation. */
      onAnimationEnd: (event: AnimationEvent<HTMLElement>) => {
        if (isTop && layer.ready && event.target === event.currentTarget) settle(layer.id);
      },
    };
  });
}
