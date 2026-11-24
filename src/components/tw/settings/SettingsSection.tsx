import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  id: string;
  number: string;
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
      className={cn("scroll-mt-16 py-6 first:pt-0", className)}
    >
      <div className="flex items-baseline gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "w-6 shrink-0 font-serif text-step-0 tabular-nums transition-colors",
            active ? "text-primary" : "text-muted-foreground"
          )}
        >
          {number}
        </span>

        <div className="min-w-0">
          <h2
            id={`${id}-title`}
            className="font-serif text-step-4 font-medium"
          >
            {title}
          </h2>

          {description && (
            <p className="mt-1 max-w-[62ch] text-step-1 text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 pl-8">{children}</div>
    </section>
  );
}
