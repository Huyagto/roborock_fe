import assert from "node:assert/strict";
import test from "node:test";
import { translateOperationalNotificationText } from "../../../src/shared/lib/operationalNotificationLabels.js";

test("translates historical procurement notifications for supervisor", () => {
  assert.equal(
    translateOperationalNotificationText("Procurement request #25"),
    "Yêu cầu nhập hàng #25",
  );
  assert.equal(
    translateOperationalNotificationText("Warehouse Staff requested stock for Chi Nhánh Bến Nghé. Supervisor approval is required."),
    "Nhân viên kho đã gửi yêu cầu nhập hàng cho Chi Nhánh Bến Nghé. Cần quản lý chi nhánh phê duyệt.",
  );
});

test("translates later procurement workflow notifications", () => {
  assert.equal(
    translateOperationalNotificationText("Procurement needs BOD approval #25"),
    "Yêu cầu nhập hàng #25 cần Ban điều hành phê duyệt",
  );
  assert.equal(
    translateOperationalNotificationText("BOD approved supplier import. Warehouse can complete receipt when goods arrive."),
    "Ban điều hành đã duyệt nhập hàng từ nhà cung cấp. Kho có thể hoàn tất nhận hàng khi hàng đến.",
  );
});

test("keeps user-entered notification text unchanged", () => {
  assert.equal(translateOperationalNotificationText("Thiếu hàng gấp"), "Thiếu hàng gấp");
});
