import { Navigate } from "react-router";

import { useAppSelector } from "@/store/auth/hooks";

export default function RootRedirect() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  return <Navigate to={isAuthenticated ? "/media/home" : "/login"} replace />;
}
