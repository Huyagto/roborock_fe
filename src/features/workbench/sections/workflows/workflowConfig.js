import workbenchApi from "@/features/workbench/api/workbenchApi";

export const WORKFLOW_SOURCES = [
  { key: "shortages", label: "Thiếu hàng", permission: "stock_shortage.read", list: () => workbenchApi.listStockShortages() },
  { key: "purchaseOrders", label: "Đơn mua NCC", permission: "purchase_order.read", list: () => workbenchApi.listPurchaseOrders(), detail: workbenchApi.getPurchaseOrder },
  { key: "afterSales", label: "Bảo hành / đổi trả", permission: "after_sales.read", list: () => workbenchApi.listAfterSalesCases(), detail: workbenchApi.getAfterSalesCase },
  { key: "supplierReturns", label: "Trả hàng NCC", permission: "supplier_return.read", list: () => workbenchApi.listSupplierReturns(), detail: workbenchApi.getSupplierReturn },
];

export const WORKFLOW_ACTIONS = {
  shortages: {
    DRAFT: [["submit", "Gửi duyệt", "stock_shortage.create"]],
    WAITING_STORE_APPROVAL: [["store-approve", "Duyệt", "stock_shortage.store_approve"], ["store-reject", "Từ chối", "stock_shortage.store_approve"]],
    STORE_APPROVED: [["ops-review", "Ops tiếp nhận", "stock_shortage.ops_review"]],
    OPS_REVIEWING: [["sourcing", "Tìm nguồn", "stock_shortage.ops_review"]],
  },
  purchaseOrders: {
    DRAFT: [["send", "Gửi NCC", "purchase_order.send"]],
    SENT_TO_SUPPLIER: [["confirm", "NCC xác nhận", "purchase_order.confirm"], ["reject", "NCC từ chối", "purchase_order.confirm"], ["delay", "Báo trễ", "purchase_order.confirm"], ["cancel", "Hủy", "purchase_order.send"]],
    DELAYED: [["confirm", "NCC xác nhận", "purchase_order.confirm"], ["cancel", "Hủy", "purchase_order.send"]],
    SUPPLIER_CONFIRMED: [["delay", "Báo trễ", "purchase_order.confirm"], ["cancel", "Hủy", "purchase_order.send"]],
    FULLY_RECEIVED: [["close", "Đóng PO", "purchase_order.send"]],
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
    DRAFT: [["submit", "Gửi Ops", "supplier_return.create"]],
    SUBMITTED_TO_OPS: [["ops-review", "Ops tiếp nhận", "supplier_return.ops_review"]],
    OPS_REVIEWING: [["submit-bod", "Trình BOD", "supplier_return.ops_review"]],
    WAITING_BOD_APPROVAL: [["bod-approve", "BOD duyệt", "supplier_return.bod_approve"], ["bod-reject", "BOD từ chối", "supplier_return.bod_approve"]],
    BOD_APPROVED: [["rma", "Ghi nhận RMA", "supplier_return.ops_review"], ["pack", "Đóng gói", "supplier_return.ship"]],
    WAITING_SUPPLIER_RMA: [["pack", "Đóng gói", "supplier_return.ship"]],
    READY_TO_PACK: [["pack", "Đóng gói", "supplier_return.ship"]],
    PACKED: [["ship", "Xuất trả NCC", "supplier_return.ship"]],
    SHIPPED: [["received", "NCC đã nhận", "supplier_return.ops_review"]],
    SUPPLIER_RECEIVED: [["settle", "Đối soát", "supplier_return.settle"]],
    PARTIALLY_SETTLED: [["settle", "Đối soát tiếp", "supplier_return.settle"], ["receive-replacement", "Nhận hàng đổi", "supplier_return.receive_replacement"]],
    WAITING_SUPPLIER_RESOLUTION: [["settle", "Đối soát tiếp", "supplier_return.settle"], ["receive-replacement", "Nhận hàng đổi", "supplier_return.receive_replacement"]],
    SETTLED: [["complete", "Hoàn tất", "supplier_return.settle"]],
  },
};

export function workflowContext(domain, row) {
  if (domain === "shortages") return row.warehouse?.name || row.branch?.name;
  if (domain === "purchaseOrders") return row.supplier?.name || row.warehouse?.name;
  return row.reason || row.note;
}
