import { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/*
 * The one section heading in the app: serif, sentence case, with a hairline
 * that delimits the block below it. The month in the register, the groups in
 * statistics and the settings sections all use this, so they cannot drift.
 * Actions sit outside the heading element so the document outline stays clean.
 */
export const SectionHeading = ({ children, actions, className }: SectionHeadingProps) => {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-border pb-2",
        className
      )}
    >
      <h2 className="min-w-0 font-serif text-step-4 font-medium">{children}</h2>

      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
};
