import { type ReactNode, useState } from "react";
import { Navigate } from "react-router";

import { useAppSelector } from "@/store/auth/hooks";

/*
 * Sends an already signed-in visitor straight to the app. The initial state
 * keeps the guard from racing the login/register flow: when authentication
 * happens after the page mounts, that flow owns the next navigation (the
 * original destination after login, or onboarding after registration).
 */
export default function PublicOnlyRoute({
  children,
}: {
  children: ReactNode;
}) {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [authenticatedOnMount] = useState(isAuthenticated);

  if (authenticatedOnMount && isAuthenticated) {
    return <Navigate to="/media/home" replace />;
  }

  return <>{children}</>;
}
