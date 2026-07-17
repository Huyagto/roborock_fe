import { workflowApi } from "@/features/workbench/api/workflowApi";

export const WORKFLOW_SOURCES = [
  { key: "shortages", label: "Thiếu hàng", permission: "stock_shortage.read", list: () => workflowApi.listStockShortages() },
  { key: "purchaseOrders", label: "Đơn mua NCC", permission: "purchase_order.read", permissions: ["purchase_order.read", "goods_receipt.read"], list: () => workflowApi.listPurchaseOrders({ receiptItems: true }), detail: workflowApi.getPurchaseOrder },
  { key: "afterSales", label: "Bảo hành / đổi trả", permission: "after_sales.read", list: () => workflowApi.listAfterSalesCases(), detail: workflowApi.getAfterSalesCase },
  { key: "externalRepairs", label: "Sửa ngoài bảo hành", permission: "after_sales.read", permissions: ["after_sales.read", "warranty.replacement_approve"], list: (_roleName, params) => workflowApi.listExternalRepairCases(params), detail: workflowApi.getAfterSalesCase },
  { key: "supplierReturns", label: "Trả hàng NCC", permission: "supplier_return.read", list: () => workflowApi.listSupplierReturns(), detail: workflowApi.getSupplierReturn },
];

export const WORKFLOW_ACTIONS = {
  shortages: {
    DRAFT: [["submit", "Gửi duyệt", "stock_shortage.create", ["WAREHOUSE_STAFF", "STORE_SUPERVISOR"]]],
    WAITING_STORE_APPROVAL: [["store-approve", "Duyệt", "stock_shortage.store_approve", ["STORE_SUPERVISOR"]], ["store-reject", "Từ chối", "stock_shortage.store_approve", ["STORE_SUPERVISOR"]]],
    STORE_APPROVED: [["ops-review", "Ops tiếp nhận", "stock_shortage.ops_review", ["OPERATIONS_MANAGER"]]],
    OPS_REVIEWING: [["sourcing", "Tìm nguồn", "stock_shortage.ops_review", ["OPERATIONS_MANAGER"]]],
  },
  purchaseOrders: {
    DRAFT: [["send", "Gửi NCC", "purchase_order.send", ["BOD"]]],
    SENT_TO_SUPPLIER: [["confirm", "NCC xác nhận", "purchase_order.confirm", ["BOD"]], ["reject", "NCC từ chối", "purchase_order.confirm", ["BOD"]], ["delay", "Báo trễ", "purchase_order.read", ["OPERATIONS_MANAGER"]], ["cancel", "Hủy", "purchase_order.send", ["BOD"]]],
    DELAYED: [["confirm", "NCC xác nhận", "purchase_order.confirm", ["BOD"]], ["cancel", "Hủy", "purchase_order.send", ["BOD"]]],
    SUPPLIER_CONFIRMED: [["delay", "Báo trễ", "purchase_order.read", ["OPERATIONS_MANAGER"]], ["cancel", "Hủy", "purchase_order.send", ["BOD"]]],
    FULLY_RECEIVED: [["close", "Đóng PO", "purchase_order.send", ["BOD"]]],
  },
  afterSales: {
    SUBMITTED: [["review", "Tiếp nhận", "after_sales.service_review"]],
    SERVICE_REVIEWING: [["approve-receipt", "Cho phép nhận", "after_sales.service_review"], ["wait-customer", "Chờ khách", "after_sales.service_review"], ["reject", "Từ chối", "after_sales.approve"]],
    APPROVED_FOR_RECEIPT: [["receive", "Đã nhận sản phẩm", "after_sales.receive"]],
    PRODUCT_RECEIVED: [["inspect", "Bắt đầu kiểm tra", "after_sales.diagnose"]],
    INSPECTING: [["approve-return", "Duyệt trả ngoại lệ", "after_sales.exception_approve"], ["approve-exchange", "Duyệt đổi", "after_sales.approve"], ["approve-repair", "Duyệt sửa", "after_sales.approve"]],
    REPAIR_APPROVED: [["repair", "Bắt đầu sửa", "after_sales.diagnose"]],
    REPAIRING: [["qc", "Kiểm định", "after_sales.diagnose"]],
    QUALITY_CHECK: [["handover", "Sẵn sàng bàn giao", "after_sales.service_review"]],
    EXCHANGE_APPROVED: [["create-replacement", "Tạo đơn đổi", "after_sales.approve"], ["handover", "Sẵn sàng bàn giao", "after_sales.service_review"]],
    READY_FOR_HANDOVER: [["complete", "Hoàn tất", "after_sales.service_review"]],
  },
  supplierReturns: {
    DRAFT: [["submit", "Gửi Supervisor", "supplier_return.create", ["WAREHOUSE_STAFF"]]],
    WAITING_SUPERVISOR_APPROVAL: [["supervisor-approve", "Duyệt và chuyển OPS", "supplier_return.store_approve", ["STORE_SUPERVISOR"]], ["supervisor-reject", "Trả Warehouse chỉnh sửa", "supplier_return.store_approve", ["STORE_SUPERVISOR"]]],
    SUPERVISOR_REJECTED: [["revise", "Chỉnh sửa lại hồ sơ", "supplier_return.create", ["WAREHOUSE_STAFF"]]],
    SUBMITTED_TO_OPS: [["ops-review", "Ops tiếp nhận", "supplier_return.ops_review", ["OPERATIONS_MANAGER"]]],
    OPS_REVIEWING: [["submit-bod", "Trình BOD", "supplier_return.ops_review", ["OPERATIONS_MANAGER"]], ["ops-reject", "Trả Warehouse chỉnh sửa", "supplier_return.ops_review", ["OPERATIONS_MANAGER"]]],
    OPS_REJECTED: [["revise", "Chỉnh sửa lại hồ sơ", "supplier_return.create", ["WAREHOUSE_STAFF"]]],
    WAITING_BOD_APPROVAL: [["bod-approve", "BOD duyệt", "supplier_return.bod_approve", ["BOD"]], ["bod-reject", "BOD từ chối", "supplier_return.bod_approve", ["BOD"]]],
    BOD_REJECTED: [["revise", "Chỉnh sửa lại hồ sơ", "supplier_return.create", ["WAREHOUSE_STAFF"]]],
    BOD_APPROVED: [["rma", "Ghi nhận RMA", "supplier_return.ops_review", ["OPERATIONS_MANAGER"]], ["pack", "Đóng gói", "supplier_return.ship", ["WAREHOUSE_STAFF"]]],
    WAITING_SUPPLIER_RMA: [["pack", "Đóng gói", "supplier_return.ship", ["WAREHOUSE_STAFF"]]],
    READY_TO_PACK: [["pack", "Đóng gói", "supplier_return.ship", ["WAREHOUSE_STAFF"]]],
    PACKED: [["ship", "Xuất trả NCC", "supplier_return.ship", ["WAREHOUSE_STAFF"]]],
    SHIPPED: [["received", "NCC đã nhận", "supplier_return.ops_review", ["OPERATIONS_MANAGER"]]],
    SUPPLIER_RECEIVED: [["settle", "Đối soát", "supplier_return.settle", ["OPERATIONS_MANAGER"]]],
    PARTIALLY_SETTLED: [["settle", "Đối soát tiếp", "supplier_return.settle", ["OPERATIONS_MANAGER"]], ["receive-replacement", "Nhận hàng đổi", "supplier_return.receive_replacement", ["WAREHOUSE_STAFF"]]],
    WAITING_SUPPLIER_RESOLUTION: [["settle", "Đối soát tiếp", "supplier_return.settle", ["OPERATIONS_MANAGER"]], ["receive-replacement", "Nhận hàng đổi", "supplier_return.receive_replacement", ["WAREHOUSE_STAFF"]]],
    SETTLED: [["complete", "Hoàn tất", "supplier_return.settle", ["OPERATIONS_MANAGER"]]],
  },
};

export function workflowContext(domain, row) {
  if (domain === "shortages") return row.warehouse?.name || row.branch?.name;
  if (domain === "purchaseOrders") return row.supplier?.name || row.warehouse?.name;
  return row.reason || row.note;
}

export function workflowProduct(row) {
  return {
    name: row.product?.name || (row.productId ? `Sản phẩm #${row.productId}` : "Chưa xác định"),
    identifier: row.product?.sku || row.serialNumber || "",
  };
}
