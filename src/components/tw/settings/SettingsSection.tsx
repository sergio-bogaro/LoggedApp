import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  id: string;
  number: string;
  total?: number;
  title: string;
  description?: string;
  active?: boolean;
  children: ReactNode;
  className?: string;
}

/*
 * One section of the settings document. The number is a real table-of-contents
 * entry, not decoration: it matches the index on the left and keeps the
 * reading order stable while scrolling.
 */
export function SettingsSection({
  id,
  number,
  total,
  title,
  description,
  active = false,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-active={active ? "true" : undefined}
      className={cn(
        "scroll-mt-16 border-t border-border py-10 first:border-t-0 first:pt-0",
        className
      )}
    >
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] lg:grid-cols-[5rem_minmax(0,1fr)] lg:gap-x-8">
        <div className="flex items-baseline gap-2 sm:flex-col sm:items-start sm:gap-1">
          <span
            aria-hidden="true"
            className={cn(
              "font-serif text-step-5 leading-none tabular-nums transition-colors lg:text-step-6",
              active ? "text-primary" : "text-muted-foreground/35"
            )}
          >
            {number}
          </span>

          {total !== undefined && (
            <span
              aria-hidden="true"
              className="hidden text-step-0 font-medium uppercase tracking-[0.16em] tabular-nums text-muted-foreground sm:inline"
            >
              {number} / {String(total).padStart(2, "0")}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h2
            id={`${id}-title`}
            className="font-serif text-step-4 font-medium"
          >
            {title}
          </h2>

          {description && (
            <p className="mt-1 max-w-[70ch] text-step-1 text-muted-foreground">
              {description}
            </p>
          )}

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
