import LoginPage from "@/components/layout/LoginPage";

export const metadata = {
  title: "Đăng ký khách hàng | RoboPremium",
};

export default function CustomerRegisterPage() {
  return (
    <LoginPage
      title="Tạo tài khoản khách hàng"
      mode="register"
      showCustomerOptions
    />
  );
}
