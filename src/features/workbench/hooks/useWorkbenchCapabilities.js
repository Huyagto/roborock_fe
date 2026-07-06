import { useMemo } from "react";
import { getAdminRoleKey, getStaffRoleKey, getUserRoleValue } from "@/components/dashboard/roleAccess";
import {
  ADMIN_MODULES,
  BOD_MODULES,
  HR_MODULES,
  OPERATIONS_MANAGER_MODULES,
  POS_MODULES,
  PRODUCT_MANAGER_MODULES,
  SERVICE_STAFF_MODULES,
  STAFF_MODULES,
  SUPERVISOR_MODULES,
  TECH_STAFF_MODULES,
  WAREHOUSE_STAFF_MODULES,
} from "@/shared/config/moduleRegistry";

function mergeModuleRegistries(...registries) {
  const merged = new Map();

  registries.flat().forEach((module) => {
    if (!module?.id) return;
    const current = merged.get(module.id);
    if (!current) {
      merged.set(module.id, { ...module, permissions: [...(module.permissions || [])] });
      return;
    }

    merged.set(module.id, {
      ...current,
      permissions: [...new Set([...(current.permissions || []), ...(module.permissions || [])])],
    });
  });

  return [...merged.values()];
}

function inferWorkbenchRoleScope(user) {
  const rawRole = getUserRoleValue(user);
  const adminRoleKey = getAdminRoleKey(rawRole);
  if (adminRoleKey) return adminRoleKey;

  const staffRoleKey = getStaffRoleKey(rawRole);
  if (staffRoleKey) return staffRoleKey;

  return "admin";
}

function getRegistryForRoleScope(roleScope) {
  switch (roleScope) {
    case "system-admin":
      return ADMIN_MODULES;
    case "bod":
      return BOD_MODULES;
    case "hr":
      return HR_MODULES;
    case "product-manager":
      return PRODUCT_MANAGER_MODULES;
    case "operations":
      return OPERATIONS_MANAGER_MODULES;
    case "supervisor":
      return SUPERVISOR_MODULES;
    case "pos-staff":
      return POS_MODULES;
    case "service-staff":
      return SERVICE_STAFF_MODULES;
    case "tech-staff":
      return TECH_STAFF_MODULES;
    case "warehouse-staff":
      return WAREHOUSE_STAFF_MODULES;
    default:
      return null;
  }
}

export default function useWorkbenchCapabilities({ user, roleScope, pathname, can }) {
  const resolvedRoleScope = roleScope || inferWorkbenchRoleScope(user);
  const isBodRoleScope = resolvedRoleScope === "bod";
  const isSupervisorRoleScope = resolvedRoleScope === "supervisor";
  const isTechRoleScope = resolvedRoleScope === "tech-staff";
  const isWarehouseRoleScope = resolvedRoleScope === "warehouse-staff";
  const isStaffRoute = pathname.startsWith("/staff/");
  const isBranchRoleScope = isStaffRoute
    || isSupervisorRoleScope
    || resolvedRoleScope === "pos-staff"
    || resolvedRoleScope === "service-staff"
    || resolvedRoleScope === "tech-staff"
    || isWarehouseRoleScope;

  const canReadInventory = can("inventory.read");
  const canReadAnalytics = can("analytics.read");
  const canManageBranches = can("branch.read");
  const canReadUsers = can("user.read");
  const canCreatePosSale = can("pos.sale.create");
  const canReadRepairs = can("repair.read");
  const canUpdateRepairs = can("repair.update");
  const canReadRepairParts = can("repair.part.read");
  const canDiagnoseRepairs = can("repair.diagnose");
  const canReadAppointments = can("appointment.read");
  const canReadQuality = can("quality.read");
  const canReadStocktake = can("stocktake.read");
  const canCreateInbound = can("inventory.inbound.create");
  const canCreateOutbound = can("inventory.outbound.create");
  const canApproveWorkflow = can("workflow.approve");
  const canReadAuditLogs = can("audit_log.read");
  const canReadHrAttendance = can("hr.attendance.read");
  const canReadHrPayroll = can("hr.payroll.read");
  const canReadHrRecruitment = can("hr.recruitment.read");
  const canReadPartners = can("partner.read");
  const canReadCampaigns = can("marketing.campaign.read");
  const canReadLeads = can("marketing.lead.read");
  const canReadContracts = can("contract.read");

  const isBranchWorkbench = isBranchRoleScope;
  const canUseSupervisorViews = isSupervisorRoleScope || (canManageBranches && canReadUsers);
  const canUseHrViews = canReadHrAttendance || canReadHrPayroll || canReadHrRecruitment;
  const canUseServiceViews = canReadRepairs && can("customer.read");
  const canUseTechViews = isTechRoleScope || canReadRepairs || canUpdateRepairs || canReadRepairParts || canDiagnoseRepairs || canReadAppointments || canReadQuality;
  const canUseWarehouseViews = isWarehouseRoleScope;
  const canUseOperationsViews = canReadInventory && (canReadAnalytics || canApproveWorkflow || canCreateInbound || canCreateOutbound);
  const canUseExecutiveViews = canReadInventory && canReadAnalytics;
  const canUseBodViews = isBodRoleScope;

  const unifiedRegistry = useMemo(
    () => mergeModuleRegistries(
      ADMIN_MODULES,
      STAFF_MODULES,
      SUPERVISOR_MODULES,
      POS_MODULES,
      PRODUCT_MANAGER_MODULES,
      HR_MODULES,
      OPERATIONS_MANAGER_MODULES,
      BOD_MODULES,
      SERVICE_STAFF_MODULES,
      TECH_STAFF_MODULES,
      WAREHOUSE_STAFF_MODULES,
    ),
    [],
  );
  const scopedRegistry = getRegistryForRoleScope(resolvedRoleScope);

  return {
    roleScope: resolvedRoleScope,
    registry: scopedRegistry || unifiedRegistry,
    isBranchWorkbench,
    isExecutiveWorkbench: canUseExecutiveViews,
    canReadInventory,
    canReadAnalytics,
    canManageBranches,
    canReadUsers,
    canCreatePosSale,
    canReadRepairs,
    canUpdateRepairs,
    canReadRepairParts,
    canDiagnoseRepairs,
    canReadAppointments,
    canReadQuality,
    canReadStocktake,
    canCreateInbound,
    canCreateOutbound,
    canApproveWorkflow,
    canReadAuditLogs,
    canReadHrAttendance,
    canReadHrPayroll,
    canReadHrRecruitment,
    canReadPartners,
    canReadCampaigns,
    canReadLeads,
    canReadContracts,
    canUseSupervisorViews,
    canUseHrViews,
    canUseServiceViews,
    canUseTechViews,
    canUseWarehouseViews,
    canUseOperationsViews,
    canUseExecutiveViews,
    canUseBodViews,
  };
}
