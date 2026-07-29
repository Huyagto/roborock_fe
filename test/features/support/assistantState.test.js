import assert from "node:assert/strict";
import test from "node:test";

import {
  getInitialAssistantMessage,
  getActionDisplayContent,
  isDisplayableAssistantMessage,
  isInternalRouteMessage,
  isRequiredSupportFlowAction,
  mapApiMessage,
} from "../../../src/features/support/logic/customer-ai-assistant-widget/assistantState.js";

test("complaint chat starts with the customer's issue, not an internal route", () => {
  const message = getInitialAssistantMessage("complaint");

  assert.match(message.content, /Bạn cần hỗ trợ vấn đề gì/i);
  assert.doesNotMatch(message.content, /\/support\/complaint/i);
  assert.deepEqual(message.actions, []);
});

test("internal route commands and their legacy introduction are not rendered as chat", () => {
  assert.equal(isInternalRouteMessage("/support/complaint"), true);
  assert.equal(isDisplayableAssistantMessage({ role: "user", content: "/support/complaint" }), false);
  assert.equal(
    isDisplayableAssistantMessage({ role: "assistant", content: "Bạn đang ở mục /support/complaint. Đây là khu vực để gửi khiếu nại." }),
    false,
  );
  assert.equal(
    isDisplayableAssistantMessage({ role: "assistant", content: "Mình có thể hỗ trợ khiếu nại. Bạn cho mình biết ngắn gọn: vấn đề của bạn là gì?" }),
    false,
  );
  assert.equal(mapApiMessage({ role: "user", content: "/support/complaint" }), null);
});

test("only mandatory complaint and warranty actions are displayed as choices", () => {
  assert.equal(isRequiredSupportFlowAction({ id: "order-73" }), true);
  assert.equal(isRequiredSupportFlowAction({ id: "item-91" }), true);
  assert.equal(isRequiredSupportFlowAction({ id: "device-2" }), true);
  assert.equal(isRequiredSupportFlowAction({ id: "issue-4" }), true);
  assert.equal(isRequiredSupportFlowAction({ id: "confirm" }), true);
  assert.equal(isRequiredSupportFlowAction({ id: "qa-warranty" }), false);
  assert.equal(isRequiredSupportFlowAction({ id: "view-after-sales-13" }), false);
});

test("support action uses its customer-facing label in the conversation", () => {
  assert.equal(
    getActionDisplayContent({ label: "Tôi tự mang máy đến", value: "SELF_DROPOFF" }),
    "Tôi tự mang máy đến",
  );
  assert.equal(getActionDisplayContent({ value: "CARRIER_PICKUP" }), "CARRIER_PICKUP");
});
