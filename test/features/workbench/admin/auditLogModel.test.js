import assert from "node:assert/strict";
import test from "node:test";
import {
  formatAuditPrimitive,
  getAuditActionLabel,
  getAuditDescriptionLabel,
  getAuditModuleLabel,
} from "../../../../src/features/workbench/sections/admin/model/auditLogModel.js";

test("translates audit module and action labels for BOD", () => {
  assert.equal(getAuditModuleLabel("workbench"), "Vận hành");
  assert.equal(getAuditModuleLabel("access-management"), "Quản lý truy cập");
  assert.equal(
    getAuditActionLabel("online-order.status.update"),
    "Cập nhật trạng thái đơn hàng trực tuyến",
  );
  assert.equal(
    getAuditActionLabel("user.branches.replace"),
    "Cập nhật chi nhánh người dùng",
  );
});

test("translates generated online order audit descriptions and statuses", () => {
  assert.equal(
    getAuditDescriptionLabel({
      action: "online-order.status.update",
      description: "Updated online order #31 from CONFIRMED to PREPARING",
    }),
    "Đã cập nhật đơn hàng trực tuyến #31 từ Đã xác nhận đơn sang Chờ xác nhận lấy hàng.",
  );
  assert.equal(
    formatAuditPrimitive("WAITING_WAREHOUSE_RECEIPT", "status"),
    "Chờ kho xác nhận nhập hàng",
  );
});

test("keeps user-entered audit notes unchanged", () => {
  assert.equal(
    getAuditDescriptionLabel({
      action: "TRANSITION",
      description: "Đã xác minh sản phẩm tại quầy.",
    }),
    "Đã xác minh sản phẩm tại quầy.",
  );
});
test("translates historical warranty audit descriptions", () => {
  const cases = [
    ["Product received and matched to the selected device code", "Đã tiếp nhận sản phẩm và đối chiếu đúng mã thiết bị đã chọn."],
    ["Technical inspection started", "Kỹ thuật viên đã bắt đầu kiểm tra sản phẩm."],
    ["Customer approved supplier return", "Khách hàng đã đồng ý gửi sản phẩm đến nhà cung cấp."],
    ["Warranty replacement completed", "Đã hoàn tất đổi sản phẩm bảo hành."],
  ];

  for (const [description, expected] of cases) {
    assert.equal(
      getAuditDescriptionLabel({ action: "TRANSITION", module: "warranty", description }),
      expected,
    );
  }
});

test("translates remaining operational audit codes", () => {
  assert.equal(getAuditModuleLabel("goods_receipt"), "Nhận hàng nhà cung cấp");
  assert.equal(getAuditActionLabel("pos.sale.create"), "Tạo đơn bán hàng tại quầy");
  assert.equal(getAuditActionLabel("CREATE", "complaint"), "Tạo khiếu nại");
  assert.equal(
    getAuditDescriptionLabel({
      action: "transfer.status.update",
      module: "workbench",
      description: "Updated transfer #12 from PENDING to IN_TRANSIT",
    }),
    "Đã cập nhật yêu cầu điều chuyển #12 từ Chờ duyệt sang Đang vận chuyển.",
  );
});
