import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

export interface SettingsSectionLink {
  id: string;
  number: string;
  label: string;
}

interface SettingsIndexProps {
  sections: SettingsSectionLink[];
  active: string;
  onActiveChange: (id: string) => void;
}

/*
 * The chapter index. It is a horizontal strip at every breakpoint; the active
 * item draws its own underline. The state is owned by the page so the section
 * numerals can acknowledge the same change.
 */
export function SettingsIndex({
  sections,
  active,
  onActiveChange,
}: SettingsIndexProps) {
  const { t } = useTranslation("common");
  const visibleRef = useRef(new Map<string, number>());
  const pinnedRef = useRef<string | null>(null);
  const [navigationToken, setNavigationToken] = useState(0);

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    const visible = visibleRef.current;
    visible.clear();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top);
          } else {
            visible.delete(entry.target.id);
          }
        });

        /* While a click is travelling to its destination, the observer keeps
           measuring but does not pull the index through every chapter. */
        if (pinnedRef.current) return;

        const first = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
        if (first) onActiveChange(first[0]);
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      visible.clear();
    };
  }, [sections, onActiveChange]);

  useEffect(() => {
    if (navigationToken === 0) return;

    let released = false;

    const release = () => {
      if (released) return;
      released = true;
      pinnedRef.current = null;

      const first = [...visibleRef.current.entries()].sort(
        (a, b) => a[1] - b[1]
      )[0];
      if (first) onActiveChange(first[0]);
    };

    window.addEventListener("scrollend", release, { once: true });
    const timeout = window.setTimeout(release, 1500);

    return () => {
      window.removeEventListener("scrollend", release);
      window.clearTimeout(timeout);
    };
  }, [navigationToken, onActiveChange]);

  const handleNavigate = (id: string) => {
    pinnedRef.current = id;
    setNavigationToken((token) => token + 1);
    onActiveChange(id);
  };

  return (
    <nav aria-label={t("settings.index.label")} className="min-w-0">
      <p className="text-step-0 font-medium text-muted-foreground">
        {t("settings.index.label")}
      </p>

      <ol className="relative mt-1 -mx-1 flex flex-nowrap gap-1 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:thin] [scrollbar-color:var(--border)_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border">
        {sections.map((section) => {
          const isActive = section.id === active;

          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => handleNavigate(section.id)}
                className={cn(
                  "group relative flex min-h-11 items-center gap-2 whitespace-nowrap rounded-control px-3 py-2 text-step-1 transition-colors",
                  "after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 after:content-['']",
                  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  isActive
                    ? "bg-accent text-foreground after:scale-x-100"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
              >
                <span className="flex items-baseline gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "font-serif text-step-0 tabular-nums transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {section.number}
                  </span>
                  <span className="font-medium">{section.label}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
