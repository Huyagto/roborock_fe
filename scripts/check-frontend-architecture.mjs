import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("src");
const sourceExtensions = new Set([".js", ".jsx", ".ts", ".tsx"]);
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  if (!entries.length) errors.push(`${path.relative(root, directory)}: empty directory`);

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (/[A-Z]/.test(entry.name)) errors.push(`${path.relative(root, absolutePath)}: directory must use kebab-case`);
      await walk(absolutePath);
      continue;
    }
    if (!sourceExtensions.has(path.extname(entry.name))) continue;
    await inspectSource(absolutePath);
  }
}

async function inspectSource(absolutePath) {
  const relativePath = path.relative(root, absolutePath).replaceAll("\\", "/");
  const source = await readFile(absolutePath, "utf8");

  if (/\/(index)\.(js|jsx|ts|tsx)$/.test(`/${relativePath}`)) {
    errors.push(`${relativePath}: barrel index files are not allowed`);
  }
  if (relativePath.startsWith("shared/") && /from\s+["']@\/(features|app)\//.test(source)) {
    errors.push(`${relativePath}: shared cannot depend on app or features`);
  }
  if (
    relativePath.startsWith("features/") &&
    !relativePath.startsWith("features/workbench/") &&
    /from\s+["']@\/features\/workbench\//.test(source)
  ) {
    errors.push(`${relativePath}: domain features cannot depend on workbench shell internals`);
  }
  if (/\/ui\/(?:[^/]+\/)*components\//.test(`/${relativePath}`)) {
    errors.push(`${relativePath}: components must be siblings of ui, not nested inside ui`);
  }
  if (relativePath.includes("/model/") && /from\s+["'](react|lucide-react|@\/shared\/ui)/.test(source)) {
    errors.push(`${relativePath}: pure model cannot depend on React, icons, or UI`);
  }
  if (relativePath.startsWith("features/system-admin/") && /from\s+["']@\/features\/workbench\//.test(source)) {
    errors.push(`${relativePath}: system-admin cannot depend on workbench internals`);
  }
  if (
    /from\s+["']@\/features\/workbench\/(components|logic|styles|ui)\/reports(?:\/|["'])/.test(
      source,
    )
  ) {
    errors.push(`${relativePath}: import reporting from its top-level feature`);
  }
  if (
    relativePath.startsWith("features/reporting/") &&
    /from\s+["']@\/features\/workbench\//.test(source)
  ) {
    errors.push(`${relativePath}: reporting cannot depend on workbench internals`);
  }
  if (/from\s+["']@\/features\/customer\/products(?:\/|["'])/.test(source)) {
    errors.push(`${relativePath}: use the catalog domain instead of the legacy customer/products path`);
  }
  if (/from\s+["']@\/features\/customer\/(content|store|notifications|support)(?:\/|["'])/.test(source)) {
    errors.push(`${relativePath}: import the owning top-level domain feature`);
  }
  if (/from\s+["']@\/features\/customer\/(cart|checkout|orders|payment-status)(?:\/|["'])/.test(source)) {
    errors.push(`${relativePath}: import cart, checkout, orders, and payment from their top-level domains`);
  }
  if (
    relativePath.startsWith("features/catalog/logic/api/") &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: catalog gateways must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/catalog/") &&
    /["']\/client\/(products|categories)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: catalog paths must come from generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/orders/") &&
    /API_ENDPOINTS\.client\.(orders|orderDetail|myOrders)/.test(source)
  ) {
    errors.push(`${relativePath}: order queries must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/orders/") &&
    /["']\/client\/orders(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: order paths must come from generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/cart/logic/api/") &&
    /["']\/cart(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: cart paths must come from generated operation contracts`);
  }
  if (
    (relativePath.startsWith("features/payment/") ||
      relativePath.startsWith("features/workbench/logic/api/")) &&
    /API_ENDPOINTS\.payment/.test(source)
  ) {
    errors.push(`${relativePath}: payment calls must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/payment/logic/api/") &&
    /["']\/payment(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: payment paths must come from generated operation contracts`);
  }
  if (
    (
      [
        "features/content/logic/api/",
        "features/locations/logic/api/",
        "features/notifications/logic/api/",
      ].some((prefix) => relativePath.startsWith(prefix)) ||
      relativePath === "features/support/logic/api/supportGateway.js"
    ) &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: domain gateways must use generated operation contracts`);
  }
  if (
    (
      [
        "features/content/logic/api/",
        "features/locations/logic/api/",
        "features/notifications/logic/api/",
      ].some((prefix) => relativePath.startsWith(prefix)) ||
      relativePath === "features/support/logic/api/supportGateway.js"
    ) &&
    /["']\/client\/(banners|videos|page-sections|branches|notifications|tickets|support-assistant)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: client compatibility paths must come from generated contracts`);
  }
  if (
    relativePath.startsWith("features/reporting/logic/api/") &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: reporting gateway must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/reporting/") &&
    /["']\/workbench\/(reports|approval-history|bod-summary|branch-reports)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: reporting paths must come from generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/transfers/logic/api/") &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: transfers gateway must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/transfers/") &&
    /["']\/workbench\/transfers(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: transfer paths must come from generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/inventory/logic/api/") &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: inventory gateway must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/inventory/") &&
    /["']\/workbench\/(?:warehouses|inventory|inventory-history|inventory-alerts|inventory-allocations|import-receipts|stocktakings|faulty-products|warehouse-pick-requests|stocktaking-discrepancies)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: inventory paths must come from generated operation contracts`);
  }
  if (
    /from\s+["']@\/features\/workbench\/(?:components\/inventory|logic\/inventory|logic\/api\/inventoryApi|ui\/shell\/renderers\/InventoryWorkbenchRenderer)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: import inventory from its top-level feature`);
  }
  if (
    relativePath.startsWith("features/procurement/logic/api/") &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: procurement gateway must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/procurement/") &&
    /["']\/workbench\/(?:procurement-requests|approval-history\/procurement)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: procurement paths must come from generated operation contracts`);
  }
  if (
    /from\s+["']@\/features\/workbench\/(?:components\/procurement|logic\/procurement|logic\/api\/procurementApi|ui\/procurement|styles\/procurement)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: import procurement from its top-level feature`);
  }
  if (
    relativePath.startsWith("features/pos/logic/api/") &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(`${relativePath}: POS gateway must use generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/pos/") &&
    /["']\/workbench\/pos-(?:orders|sales)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: POS paths must come from generated operation contracts`);
  }
  if (
    relativePath.startsWith("features/pos/") &&
    /from\s+["']@\/features\/workbench\//.test(source)
  ) {
    errors.push(`${relativePath}: POS cannot depend on workbench internals`);
  }
  if (
    /from\s+["']@\/features\/workbench\/(?:components\/pos|logic\/pos|logic\/api\/posApi|ui\/shell\/renderers\/PosWorkbenchRenderer)(?:\/|["'])/.test(source)
  ) {
    errors.push(`${relativePath}: import POS from its top-level feature`);
  }
  if (
    relativePath ===
      "features/workbench-core/logic/api/workbenchCoreGateway.js" &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(
      `${relativePath}: workbench-core gateway must use generated operation contracts`,
    );
  }
  if (
    (
      relativePath.startsWith("features/workbench/") ||
      relativePath.startsWith("features/workbench-core/")
    ) &&
    /["']\/workbench\/(?:overview|branches|notifications)(?:\/|["'])/.test(
      source,
    )
  ) {
    errors.push(
      `${relativePath}: workbench-core paths must come from generated operation contracts`,
    );
  }
  if (
    relativePath ===
      "features/customer-care/logic/api/customerCareGateway.js" &&
    /from\s+["']@\/shared\/api\/endpoints["']/.test(source)
  ) {
    errors.push(
      `${relativePath}: customer-care gateway must use generated operation contracts`,
    );
  }
  if (
    relativePath.startsWith("features/customer-care/") &&
    /["']\/workbench\/(?:online-orders|customers|customer-tickets)(?:\/|["'])/.test(
      source,
    )
  ) {
    errors.push(
      `${relativePath}: customer-care paths must come from generated operation contracts`,
    );
  }
  if (
    relativePath.startsWith("features/customer-care/") &&
    /from\s+["']@\/features\/workbench\//.test(source)
  ) {
    errors.push(
      `${relativePath}: customer-care cannot depend on workbench internals`,
    );
  }
  if (
    /from\s+["']@\/features\/workbench\/(?:components\/service|logic\/service|logic\/api\/serviceApi|ui\/service|ui\/shell\/renderers\/CustomerServiceRenderer)(?:\/|["'])/.test(
      source,
    )
  ) {
    errors.push(
      `${relativePath}: import customer-care from its top-level feature`,
    );
  }
}

await walk(root);

const forbiddenDirectories = [
  "features/customer/api",
  "features/customer/products",
  "features/customer/cart",
  "features/customer/checkout",
  "features/customer/data",
  "features/customer/content",
  "features/customer/store",
  "features/customer/notifications",
  "features/customer/support",
  "features/customer/orders",
  "features/customer/payment-status",
  "features/orders/logic/api/orderApi.js",
  "features/cart/logic/api/cartApi.js",
  "features/payment/logic/api/paymentApi.js",
  "features/content/logic/api/contentApi.js",
  "features/content/logic/api/contentServerApi.js",
  "features/locations/logic/api/storeApi.js",
  "features/locations/logic/api/storeServerApi.js",
  "features/notifications/logic/api/notificationApi.js",
  "features/support/logic/api/ticketApi.js",
  "features/catalog/logic/api/productApi.js",
  "features/catalog/logic/api/productServerApi.js",
  "features/workbench/components/reports",
  "features/workbench/components/admin",
  "features/workbench/components/bod",
  "features/workbench/components/content",
  "features/workbench/components/operations",
  "features/workbench/components/supervisor",
  "features/workbench/components/tech",
  "features/workbench/logic/reports",
  "features/workbench/logic/admin",
  "features/workbench/logic/bod",
  "features/workbench/logic/content",
  "features/workbench/logic/operations",
  "features/workbench/logic/tech",
  "features/workbench/styles/reports",
  "features/workbench/styles/operations",
  "features/workbench/styles/tech",
  "features/workbench/styles/workflows",
  "features/workbench/ui/reports",
  "features/workbench/ui/content",
  "features/workbench/ui/tech",
  "features/workbench/ui/workflows",
  "features/workbench/components/transfers",
  "features/workbench/ui/transfers",
  "features/workbench/logic/inventory/hooks/useTransferActions.js",
  "features/workbench/components/inventory",
  "features/workbench/logic/inventory",
  "features/workbench/logic/api/inventoryApi.js",
  "features/workbench/ui/shell/renderers/InventoryWorkbenchRenderer.jsx",
  "features/workbench/components/procurement",
  "features/workbench/logic/procurement",
  "features/workbench/logic/api/procurementApi.js",
  "features/workbench/ui/procurement",
  "features/workbench/styles/procurement",
  "features/inventory/ui/WarehouseProcurementRequestSection.jsx",
  "features/workbench/components/pos",
  "features/workbench/logic/pos",
  "features/workbench/logic/api/posApi.js",
  "features/workbench/ui/shell/renderers/PosWorkbenchRenderer.jsx",
  "features/workbench/logic/api/workbenchCoreApi.js",
  "features/workbench/components/service",
  "features/workbench/logic/service",
  "features/workbench/logic/api/serviceApi.js",
  "features/workbench/ui/service",
  "features/workbench/ui/shell/renderers/CustomerServiceRenderer.jsx",
  "features/workbench/ui/ViewDetailsButton.jsx",
  "features/workbench/components/procurement/SupervisorBranchTransfersSection.jsx",
  "features/workbench/ui/operations/OperationsTransferQueue.jsx",
  "features/workbench/hooks",
  "features/workbench/utils",
  "features/workbench/view-models",
  "features/workbench/views",
];
for (const directory of forbiddenDirectories) {
  try {
    await readdir(path.join(root, directory));
    errors.push(`${directory}: legacy directory must be removed`);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

if (errors.length) {
  console.error("Frontend architecture check failed:\n");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log("Frontend architecture check passed.");
