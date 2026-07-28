"use client";

import useRoleWorkbenchController from "@/features/workbench/logic/shell/hooks/useRoleWorkbenchController";
import RoleWorkbenchView from "./RoleWorkbenchView";

export default function RoleWorkbenchPage({ role }) {
  const controller = useRoleWorkbenchController({ role });
  return <RoleWorkbenchView {...controller} />;
}
