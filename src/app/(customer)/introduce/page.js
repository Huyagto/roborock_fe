import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import IntroducePageView from "@/features/customer/introduce/IntroducePageView";

export const metadata = {
  title: "Giới Thiệu | Roborock Vietnam",
  description:
    "Tìm hiểu về Roborock, thương hiệu robot hút bụi và máy hút bụi lau nhà với hành trình phát triển, tầm nhìn và những giá trị tạo nên sản phẩm khác biệt.",
};

export default function GioiThieuPage() {
  return (
    <>
      <CustomerNavbar />
      <main>
        <IntroducePageView />
      </main>
      <CustomerFooter />
    </>
  );
}
