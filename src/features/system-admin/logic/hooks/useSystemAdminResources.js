import { useEffect, useEffectEvent, useRef, useState } from "react";
import { permissionsApi } from "@/features/permissions/logic/api/permissionsApi";

export default function useSystemAdminResources({
  activeId,
  activeLogType,
  emptyPagination,
  enabled,
  onError,
}) {
  const [loading, setLoading] = useState(false);
  const [loadedViewKey, setLoadedViewKey] = useState("");
  const [hasCompletedInitialLoad, setHasCompletedInitialLoad] = useState(false);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [loginLogPage, setLoginLogPage] = useState(1);
  const [activityLogPage, setActivityLogPage] = useState(1);
  const [errorLogPage, setErrorLogPage] = useState(1);
  const [logDateFrom, setLogDateFromState] = useState("");
  const [logDateTo, setLogDateToState] = useState("");
  const [loginLogPagination, setLoginLogPagination] = useState(emptyPagination);
  const [activityLogPagination, setActivityLogPagination] = useState(emptyPagination);
  const [errorLogPagination, setErrorLogPagination] = useState(emptyPagination);
  const loadRequestRef = useRef(0);
  const activeLogPage = activeLogType === "activity"
    ? activityLogPage
    : activeLogType === "errors"
      ? errorLogPage
      : loginLogPage;
  const currentViewKey = activeId === "logs"
    ? `logs:${activeLogType}:${activeLogPage}`
    : ["users", "branches"].includes(activeId)
      ? activeId
      : "";

  async function loadBaseData() {
    const [nextUsers, nextRoles, nextBranches] = await Promise.all([
      permissionsApi.listUsers({ scope: "backoffice" }),
      permissionsApi.listRoles(),
      permissionsApi.listBranches(),
    ]);
    setUsers(nextUsers || []);
    setRoles(nextRoles || []);
    setBranches(nextBranches || []);
  }

  async function loadLogs() {
    const dateQuery = {
      ...(logDateFrom ? { from: new Date(`${logDateFrom}T00:00:00.000`).toISOString() } : {}),
      ...(logDateTo ? { to: new Date(`${logDateTo}T23:59:59.999`).toISOString() } : {}),
    };
    if (activeLogType === "activity") {
      const data = await permissionsApi.listActivityLogs({ limit: 20, page: activityLogPage, ...dateQuery });
      setActivityLogs(data?.items || []);
      setActivityLogPagination(data?.pagination || emptyPagination);
      return;
    }
    if (activeLogType === "errors") {
      const data = await permissionsApi.listErrorLogs({ limit: 20, page: errorLogPage, ...dateQuery });
      setErrorLogs(data?.items || []);
      setErrorLogPagination(data?.pagination || emptyPagination);
      return;
    }
    const data = await permissionsApi.listLoginLogs({ limit: 20, page: loginLogPage, ...dateQuery });
    setLoginLogs(data?.items || []);
    setLoginLogPagination(data?.pagination || emptyPagination);
  }

  async function loadData() {
    if (!["users", "branches", "logs"].includes(activeId)) return;
    const requestId = ++loadRequestRef.current;
    const requestedViewKey = currentViewKey;
    setLoading(true);
    onError("");
    try {
      if (activeId === "users") {
        await loadBaseData();
      } else if (activeId === "branches") {
        const [nextUsers, nextBranches] = await Promise.all([
          permissionsApi.listUsers({ scope: "backoffice", roleName: "STORE_SUPERVISOR" }),
          permissionsApi.listBranches(),
        ]);
        setUsers(nextUsers || []);
        setBranches(nextBranches || []);
      } else {
        await loadLogs();
      }
    } catch (error) {
      if (requestId === loadRequestRef.current) onError(error.message);
    } finally {
      if (requestId === loadRequestRef.current) {
        setLoadedViewKey(requestedViewKey);
        setHasCompletedInitialLoad(true);
        setLoading(false);
      }
    }
  }

  const loadDataEvent = useEffectEvent(loadData);
  useEffect(() => {
    if (!enabled) return undefined;
    const timer = window.setTimeout(() => void loadDataEvent(), 0);
    return () => window.clearTimeout(timer);
  }, [activeId, activeLogType, activeLogPage, enabled, logDateFrom, logDateTo]);

  function resetLogPages() {
    setLoginLogPage(1);
    setActivityLogPage(1);
    setErrorLogPage(1);
  }

  function setLogDateFrom(value) {
    setLogDateFromState(value);
    resetLogPages();
  }

  function setLogDateTo(value) {
    setLogDateToState(value);
    resetLogPages();
  }

  function clearLogDates() {
    setLogDateFromState("");
    setLogDateToState("");
    resetLogPages();
  }

  return {
    users, roles, branches, loginLogs, activityLogs, errorLogs,
    loginLogPagination, activityLogPagination, errorLogPagination,
    setLoginLogPage, setActivityLogPage, setErrorLogPage,
    logDateFrom, logDateTo, setLogDateFrom, setLogDateTo, clearLogDates,
    loadData, setLoading,
    loading: loading || Boolean(currentViewKey && currentViewKey !== loadedViewKey),
    initialLoading: !hasCompletedInitialLoad && Boolean(currentViewKey && currentViewKey !== loadedViewKey),
  };
}
