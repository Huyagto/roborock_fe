"use client";

import { AuthProvider, useAuth } from "./AuthContext";
import LoginPage from "./LoginPage";

function GuardInner({ children, loginTitle }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <LoginPage title={loginTitle} />;
  return children;
}

export default function AuthGuard({ children, loginTitle }) {
  return (
    <AuthProvider>
      <GuardInner loginTitle={loginTitle}>{children}</GuardInner>
    </AuthProvider>
  );
}
