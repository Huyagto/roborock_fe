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

export default function useWorkbenchCapabilities({ user, roleScope, pathname, can }) {
  const resolvedRoleScope = roleScope || inferWorkbenchRoleScope(user);
  const isUnifiedWorkbench = pathname.startsWith("/workbench");

  const canReadInventory = can("inventory.read");
  const canReadAnalytics = can("analytics.read");
  const canManageBranches = can("branch.read");
  const canReadUsers = can("user.read");
  const canCreatePosSale = can("pos.sale.create");
  const canReadRepairs = can("repair.read");
  const canUpdateRepairs = can("repair.update");
  const canReadRepairParts = can("repair.part.read");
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

  const isBranchWorkbench = pathname.startsWith("/staff/") || canManageBranches || canCreatePosSale || canReadRepairs || canCreateInbound || canCreateOutbound || canReadStocktake;
  const canUseSupervisorViews = canManageBranches && canReadUsers;
  const canUseHrViews = canReadHrAttendance || canReadHrPayroll || canReadHrRecruitment;
  const canUseServiceViews = canReadRepairs && can("customer.read");
  const canUseTechViews = canUpdateRepairs || canReadRepairParts;
  const canUseWarehouseViews = canCreateInbound || canCreateOutbound || canReadStocktake;
  const canUseOperationsViews = canReadInventory && (canReadAnalytics || canApproveWorkflow || canCreateInbound || canCreateOutbound);
  const canUseExecutiveViews = canReadInventory && canReadAnalytics;
  const canUseBodViews = canReadPartners || canReadCampaigns || canReadLeads || canReadContracts || canReadAuditLogs;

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
  let registry = ADMIN_MODULES;

  if (isUnifiedWorkbench) {
    registry = unifiedRegistry;
  } else if (resolvedRoleScope === "product-manager") {
    registry = PRODUCT_MANAGER_MODULES;
  } else if (resolvedRoleScope === "hr") {
    registry = HR_MODULES;
  } else if (resolvedRoleScope === "operations") {
    registry = OPERATIONS_MANAGER_MODULES;
  } else if (resolvedRoleScope === "bod") {
    registry = BOD_MODULES;
  } else if (resolvedRoleScope === "supervisor" || canUseSupervisorViews) {
    registry = SUPERVISOR_MODULES;
  } else if (resolvedRoleScope === "pos-staff") {
    registry = POS_MODULES;
  } else if (resolvedRoleScope === "service-staff") {
    registry = SERVICE_STAFF_MODULES;
  } else if (resolvedRoleScope === "tech-staff") {
    registry = TECH_STAFF_MODULES;
  } else if (resolvedRoleScope === "warehouse-staff") {
    registry = WAREHOUSE_STAFF_MODULES;
  } else if (resolvedRoleScope === "staff") {
    registry = STAFF_MODULES;
  } else if (isBranchWorkbench) {
    registry = STAFF_MODULES;
  }

  return {
    roleScope: resolvedRoleScope,
    registry,
    isUnifiedWorkbench,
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
