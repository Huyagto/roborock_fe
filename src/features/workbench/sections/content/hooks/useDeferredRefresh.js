import { useEffect } from "react";

export default function useDeferredRefresh(task, refreshKey) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void task();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshKey, task]);
}
