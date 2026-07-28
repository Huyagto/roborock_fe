import assert from "node:assert/strict";
import test from "node:test";
import {
  getSystemActivityActionLabel,
  getSystemActivityDescriptionLabel,
  getSystemActivityModuleLabel,
  getSystemErrorCodeLabel,
  getSystemErrorMessageLabel,
  getSystemHttpStatusLabel,
} from "../../../src/features/system-admin/logic/model/systemLogLabels.js";

test("translates system-admin activity log values", () => {
  assert.equal(getSystemActivityModuleLabel("workbench"), "Vận hành");
  assert.equal(getSystemActivityModuleLabel("access-management"), "Quản lý truy cập");
  assert.equal(
    getSystemActivityActionLabel("user.role.update"),
    "Cập nhật vai trò người dùng",
  );
  assert.equal(
    getSystemActivityDescriptionLabel({
      action: "online-order.status.update",
      description: "Updated online order #31 from PENDING_CONFIRMATION to CONFIRMED",
    }),
    "Đã cập nhật đơn hàng trực tuyến #31 từ Chờ xác nhận đơn sang Đã xác nhận.",
  );
  assert.equal(
    getSystemActivityDescriptionLabel({
      action: "goods_receipt.assign_receiver",
      description: "Assigned goods receipt #8 to user #10",
    }),
    "Đã phân công người dùng #10 nhận phiếu hàng #8.",
  );
});

test("translates current backend error log values", () => {
  const realtimeError = {
    status: 429,
    code: "SSE_CONNECTION_LIMIT",
    message: "Too many realtime connections",
  };
  assert.equal(getSystemHttpStatusLabel(realtimeError.status), "429 · Quá nhiều yêu cầu");
  assert.equal(
    getSystemErrorCodeLabel(realtimeError),
    "Vượt giới hạn kết nối thời gian thực",
  );
  assert.equal(
    getSystemErrorMessageLabel(realtimeError),
    "Có quá nhiều kết nối thời gian thực đang mở.",
  );
  assert.equal(
    getSystemErrorMessageLabel({ status: 401, message: "Invalid credentials" }),
    "Email hoặc mật khẩu không chính xác.",
  );
  assert.equal(
    getSystemErrorMessageLabel({ status: 401, message: "Invalid refresh token" }),
    "Phiên đăng nhập làm mới không hợp lệ.",
  );
});
