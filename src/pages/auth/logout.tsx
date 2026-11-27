import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { useAppDispatch } from "@/store/auth/hooks";
import { logout } from "@/store/auth/slice";

/*
 * Logout happens on a public route so the ProtectedRoute of the page the user
 * was on cannot race the redirect and send them to /login. The effect clears
 * the session, drops cached server data and lands on the login page.
 */
export default function LogoutPage() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t } = useTranslation("common");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    dispatch(logout());
    queryClient.clear();
    toast.success(t("settings.logoutSuccess"));
    navigate("/login", { replace: true });
  }, [dispatch, navigate, queryClient, t]);

  return (
    <div className="flex min-h-screen items-center justify-center text-step-1 text-muted-foreground">
      {t("a11y.loading")}
    </div>
  );
}
