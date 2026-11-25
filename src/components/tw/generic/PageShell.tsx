import { ReactNode } from "react";

import { PageHeader } from "./PageHeader";

import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  description?: string;
  leading?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

/*
 * The one shell for data screens: a page title, then a 24 px gap and a
 * 24 px vertical rhythm between the top-level blocks. Structural width is
 * capped by the layout, so pages only own their content.
 */
export const PageShell = ({
  title,
  description,
  leading,
  actions,
  children,
  className,
  contentClassName,
}: PageShellProps) => {
  return (
    <div className={cn("w-full", className)}>
      <PageHeader
        title={title}
        description={description}
        leading={leading}
        actions={actions}
      />

      <div className={cn("mt-6 space-y-6", contentClassName)}>{children}</div>
    </div>
  );
};
