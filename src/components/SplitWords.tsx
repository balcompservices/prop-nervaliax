import { Fragment, type CSSProperties } from 'react';

/**
 * Splits a line into words, each in its own clip, for the word-by-word rise
 * (styles/motion.css). `start` continues the stagger from a previous line.
 * Screen readers still read the plain sentence (the spaces stay in the text).
 */
export function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="word">
            <span style={{ '--w': start + i } as CSSProperties}>{word}</span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  );
}
