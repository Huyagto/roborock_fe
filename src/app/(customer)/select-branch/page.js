import { redirect } from "next/navigation";

export const metadata = {
  title: "Chọn chi nhánh | RoboPremium",
  description: "Chuyển đến trang thanh toán với chi nhánh phù hợp được chọn tự động.",
};

export default function Page() {
  redirect("/checkout");
}
