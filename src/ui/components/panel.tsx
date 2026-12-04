import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

/**
 * Panel: the lab's structural surface. Header slot + optional actions,
 * optional collapse that hides the body only (header stays reachable).
 */
export function Panel({
  title,
  eyebrow,
  actions,
  children,
  className,
  bodyClassName,
  ...props
}: HTMLAttributes<HTMLElement> & {
  title?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn('flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface', className)}
      {...props}
    >
      {(title || actions || eyebrow) && (
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2">
          <div className="min-w-0">
            {eyebrow && <p className="label-caps truncate">{eyebrow}</p>}
            {title && <h2 className="truncate text-[13px] font-medium text-ink">{title}</h2>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
        </header>
      )}
      <div className={cn('min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden', bodyClassName)}>{children}</div>
    </section>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('label-caps mb-2', className)}>{children}</p>;
}
