import React from 'react';
import { cn } from '../../../utils/intl';

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function Section({
  title,
  description,
  action,
  children,
  className,
  ...props
}: SectionProps): React.JSX.Element {
  return (
    <section className={cn('flex flex-col gap-[var(--tz-space-4)]', className)} {...props}>
      <div className="flex items-start justify-between gap-[var(--tz-space-4)]">
        <div>
          <h2 className="tz-text-base font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
            {title}
          </h2>
          {description && (
            <p className="tz-text-xs text-[var(--tz-text-secondary)] mt-[var(--tz-space-0-5)]">
              {description}
            </p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}
