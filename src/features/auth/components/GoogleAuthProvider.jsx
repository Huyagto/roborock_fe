"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { publicEnv } from "@/shared/validation/env";

export default function GoogleAuthProvider({ children }) {
  const clientId = publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) return children;
  return <GoogleOAuthProvider clientId={clientId}>{children}</GoogleOAuthProvider>;
}
