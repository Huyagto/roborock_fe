"use client";

import AppRouteError from "@/shared/ui/feedback/AppRouteError";

export default function Error({ error, reset }) {
  return <AppRouteError error={error} reset={reset} variant="customer" />;
}
