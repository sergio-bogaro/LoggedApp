import { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  leading?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export const PageHeader = ({
  title,
  description,
  leading,
  actions,
  className,
}: PageHeaderProps) => {
  return (
    <header className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2">
        {leading}
        <h1 className="min-w-0 truncate font-serif text-step-5 font-medium">{title}</h1>
        {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {description && (
        <p className="max-w-[70ch] text-step-1 text-muted-foreground">{description}</p>
      )}
    </header>
  );
};
