import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/login/AuthContext";
import GoogleAuthProvider from "@/components/login/GoogleAuthProvider";
import CartToastProvider from "@/features/customer/cart/components/CartToastProvider";
import CustomerAiAssistantWidget from "@/features/customer/support/CustomerAiAssistantWidget";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "RoboPremium | Smart cleaning showroom",
  description:
    "RoboPremium helps customers choose, install, and support premium smart cleaning robots.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleAuthProvider>
          <AuthProvider>
            <CartToastProvider>
              {children}
              <CustomerAiAssistantWidget />
            </CartToastProvider>
          </AuthProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
