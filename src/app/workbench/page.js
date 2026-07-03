"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/login/AuthContext";
import AppRouteLoading from "@/components/loading/AppRouteLoading";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";

export default function WorkbenchPage() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) return;

    const nextPath = getDashboardPathForUser(user, "/");
    if (nextPath && nextPath !== "/workbench") {
      router.replace(nextPath);
    }
  }, [isAuthenticated, loading, router, user]);

  return <AppRouteLoading variant="staff" fullscreen />;
}
