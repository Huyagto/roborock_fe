import { useAuth } from "@/components/login/AuthContext";

export function useRealtimeConnection() {
  const { isAuthenticated } = useAuth();
  return { connected: isAuthenticated };
}
