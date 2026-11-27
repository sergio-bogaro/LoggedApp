import { HelpCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

type FieldHelpProps = {
  title: string;
  steps: string[];
  linkLabel?: string;
  linkUrl?: string;
};

export function FieldHelp({
  title,
  steps,
  linkLabel,
  linkUrl,
}: FieldHelpProps) {
  if (steps.length === 0) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={title}
          className="size-6 text-muted-foreground"
        >
          <HelpCircle className="size-4" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <PopoverHeader>
          <PopoverTitle>{title}</PopoverTitle>
        </PopoverHeader>

        <ol className="mt-3 list-decimal space-y-1 pl-4 text-step-0 text-muted-foreground">
          {steps.map((step, index) => (
            <li key={`${step}-${index}`}>{step}</li>
          ))}
        </ol>

        {linkLabel && linkUrl && (
          <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-step-0 font-medium text-primary underline-offset-4 hover:underline"
          >
            {linkLabel}
          </a>
        )}
      </PopoverContent>
    </Popover>
  );
}
