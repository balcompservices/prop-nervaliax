/** Long arrow used in CTAs (Figma: BTN.Arrow / Arrow 3). */
export function ArrowIcon({ className = 'arrow' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 14.7279" fill="none" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M0 7.36396V8.36396H15V7.36396V6.36396H0V7.36396ZM15.7071 8.07107C16.0976 7.68054 16.0976 7.04738 15.7071 6.65685L9.34315 0.292893C8.95262 -0.097631 8.31946 -0.097631 7.92893 0.292893C7.53841 0.683418 7.53841 1.31658 7.92893 1.70711L13.5858 7.36396L7.92893 13.0208C7.53841 13.4113 7.53841 14.0445 7.92893 14.435C8.31946 14.8256 8.95262 14.8256 9.34315 14.435L15.7071 8.07107Z"
      />
    </svg>
  );
}

/** Fine 1px arrow used inside the glass discs (Figma: Arrow 2). */
export function ChevronArrow({ direction = 'next' }: { direction?: 'next' | 'prev' }) {
  return (
    <svg
      viewBox="0 0 9 7.78"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={direction === 'prev' ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        fill="currentColor"
        d="M0 4.39V4.89H8V4.39V3.89H0V4.39ZM8.354 4.746C8.549 4.551 8.549 4.234 8.354 4.039L5.172 0.857C4.976 0.662 4.66 0.662 4.464 0.857C4.269 1.052 4.269 1.369 4.464 1.564L7.293 4.393L4.464 7.221C4.269 7.416 4.269 7.733 4.464 7.928C4.66 8.124 4.976 8.124 5.172 7.928L8.354 4.746Z"
      />
    </svg>
  );
}

export function LocationIcon() {
  return (
    <svg viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M5 9.4s3.2-2.9 3.2-5.25A3.2 3.2 0 0 0 5 .95a3.2 3.2 0 0 0-3.2 3.2C1.8 6.5 5 9.4 5 9.4Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <circle cx="5" cy="4.15" r="1.15" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}
