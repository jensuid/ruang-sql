import { useEffect, useState } from 'react';

/**
 * Screen-reader status channel: polite for progress, assertive for errors (AC-11).
 * The visible UI never depends on this element.
 */
export function StatusAnnouncer({ message, assertive }: { message: string; assertive?: boolean }) {
  const [current, setCurrent] = useState(message);

  useEffect(() => {
    setCurrent(message);
  }, [message]);

  return (
    <div aria-live={assertive ? 'assertive' : 'polite'} aria-atomic="true" className="sr-only">
      {current}
    </div>
  );
}
