import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../../lib/cn';

export interface ResizeHandleProps {
  /** `vertical` splits left/right; `horizontal` splits top/bottom. */
  orientation: 'vertical' | 'horizontal';
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  onChange: (next: number) => void;
  /** -1 when the pane being sized sits after the handle (right/bottom). */
  invert?: 1 | -1;
  label: string;
  className?: string;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Draggable, keyboard-operable splitter. Pointer capture keeps the drag alive
 * over the editor iframe/canvas; double-click restores the default size.
 */
export function ResizeHandle({
  orientation,
  value,
  min,
  max,
  defaultValue,
  onChange,
  invert = 1,
  label,
  className,
}: ResizeHandleProps) {
  const drag = useRef<{ start: number; value: number } | null>(null);

  const axis = orientation === 'vertical' ? 'clientX' : 'clientY';

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { start: event[axis], value };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const delta = (event[axis] - drag.current.start) * invert;
    onChange(clamp(Math.round(drag.current.value + delta), min, max));
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 48 : 16;
    if (event.key === 'Home') {
      event.preventDefault();
      onChange(min);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      onChange(max);
      return;
    }
    let delta = 0;
    if (orientation === 'vertical') {
      if (event.key === 'ArrowLeft') delta = -step;
      if (event.key === 'ArrowRight') delta = step;
    } else {
      if (event.key === 'ArrowUp') delta = -step;
      if (event.key === 'ArrowDown') delta = step;
    }
    if (delta === 0) return;
    event.preventDefault();
    onChange(clamp(value + delta * invert, min, max));
  };

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onChange(defaultValue)}
      title="Geser untuk mengubah ukuran · klik dua kali untuk mengembalikan"
      className={cn(
        'group relative hidden shrink-0 touch-none items-center justify-center lg:flex',
        orientation === 'vertical' ? 'w-2 cursor-col-resize' : 'h-2 cursor-row-resize',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'rounded-full bg-line-2 transition-colors group-hover:bg-accent group-focus-visible:bg-accent',
          orientation === 'vertical' ? 'h-10 w-0.5' : 'h-0.5 w-10',
        )}
      />
    </div>
  );
}
