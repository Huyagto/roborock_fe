import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/features/auth/ui/AuthContext";
import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import CustomerClientWidgets from "@/features/customer/layout/ui/shell/CustomerClientWidgets";
import errorStyles from "@/shared/ui/feedback/AppRouteError.module.css";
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

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body className="min-h-full flex flex-col" data-error-style={errorStyles.shell}>
        <GoogleAuthProvider>
          <AuthProvider>
            <CustomerClientWidgets>{children}</CustomerClientWidgets>
          </AuthProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
