import { useEffect } from "react";

export function useRealtimeEvent(type, handler) {
  useEffect(() => {
    void type;
    void handler;
  }, [handler, type]);
}
