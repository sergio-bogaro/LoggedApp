import { ReactNode } from "react";

import { Card } from "./card";

import { cn } from "@/lib/utils";

interface EntryCardProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  align?: "center" | "start";
}

/*
 * The shell for the screens that are a single object in the middle of the
 * viewport — welcome, sign in, sign up, onboarding. Content stays left aligned
 * inside the card: the card is what is centred, not the text.
 *
 * Onboarding uses `align="start"` because its sync step can grow past the
 * viewport; the page scrolls instead of clipping the top of the card.
 */
export const EntryCard = ({
  title,
  subtitle,
  icon,
  children,
  footer,
  className,
  align = "center",
}: EntryCardProps) => {
  return (
    <div
      className={cn(
        "flex min-h-screen justify-center bg-background p-4 sm:p-6",
        align === "center" ? "items-center" : "items-start"
      )}
    >
      <Card className={cn("w-full max-w-md gap-6 p-6 sm:p-8", className)}>
        <header className="space-y-2">
          {icon}

          <h1 className="font-serif text-step-5 font-medium">{title}</h1>

          {subtitle && <p className="text-step-1 text-muted-foreground">{subtitle}</p>}
        </header>

        {children}

        {footer && <div className="text-step-1 text-muted-foreground">{footer}</div>}
      </Card>
    </div>
  );
};
