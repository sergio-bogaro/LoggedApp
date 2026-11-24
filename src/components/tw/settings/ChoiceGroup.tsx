import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type ChoiceOption = {
  value: string;
  label: string;
  icon?: LucideIcon;
  swatchClassName?: string;
  sample?: ReactNode;
};

interface ChoiceGroupProps {
  legend: string;
  name: string;
  value: string;
  options: ChoiceOption[];
  onChange: (value: string) => void;
  className?: string;
}

/*
 * A native radio group drawn as a row of small proofs. Native inputs keep the
 * arrow-key behaviour and the accessible name; the label carries the selected
 * state through a border, a plane and a check, so it never depends on hue.
 */
export function ChoiceGroup({
  legend,
  name,
  value,
  options,
  onChange,
  className,
}: ChoiceGroupProps) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2 text-step-1 font-medium">{legend}</legend>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          const Icon = option.icon;

          return (
            <label
              key={option.value}
              className={cn(
                "group relative flex min-h-9 cursor-pointer items-center gap-2 rounded-control border px-3 py-1.5 text-step-1 transition-colors",
                "pointer-coarse:min-h-11",
                "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
                selected
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />

              {Icon && <Icon aria-hidden="true" className="size-4 shrink-0" />}

              {option.swatchClassName && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 shrink-0 rounded-full border border-black/10",
                    option.swatchClassName
                  )}
                />
              )}

              <span className="whitespace-nowrap">{option.label}</span>

              {option.sample && (
                <span
                  aria-hidden="true"
                  className="flex items-center text-step-0 text-muted-foreground"
                >
                  {option.sample}
                </span>
              )}

              <span
                aria-hidden="true"
                className={cn(
                  "ml-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border",
                  selected ? "border-primary" : "border-input"
                )}
              >
                {selected && <span className="size-1.5 rounded-full bg-primary" />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
