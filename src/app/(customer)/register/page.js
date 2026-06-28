import LoginPage from "@/components/login/LoginPage";

export const metadata = {
  title: "Đăng ký khách hàng | RoboPremium",
};

export default function CustomerRegisterPage() {
  return (
    <LoginPage
      title="Tạo tài khoản"
      mode="register"
      showCustomerOptions
    />
  );
}
