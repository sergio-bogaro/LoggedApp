import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface SkeletonGroupProps {
  children: ReactNode;
  className?: string;
  /** Accessible name; defaults to common.a11y.loading. */
  label?: string;
}

/*
 * One status for a whole loading placeholder. The decorative blocks stay out
 * of the accessibility tree, so screen readers hear the loading label once
 * instead of walking every rectangle.
 */
export const SkeletonGroup = ({
  children,
  className,
  label,
}: SkeletonGroupProps) => {
  const { t } = useTranslation("common");

  return (
    <div role="status" aria-busy="true" aria-label={label ?? t("a11y.loading")}>
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    </div>
  );
};
