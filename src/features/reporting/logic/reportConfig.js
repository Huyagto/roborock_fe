export const REPORT_TYPES = [
  {
    id: "overview",
    label: "Tổng quan",
    description: "Tóm tắt các chỉ số chính trong phạm vi tài khoản hiện tại.",
  },
  {
    id: "revenue",
    label: "Doanh thu",
    description: "Phân tích doanh thu POS, Online và tổng số đơn theo thời gian.",
  },
];

export const DEFAULT_REPORT = "overview";
export const VALID_REPORTS = REPORT_TYPES.map((report) => report.id);
