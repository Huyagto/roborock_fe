"use client";

import { useCallback, useEffect, useState } from "react";

import {
  createProfile,
  deleteProfile,
  getProfiles,
  setDefaultProfile,
  updateProfile,
} from "../api/profileApi";

const FRIENDLY_ERRORS = {
  401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thao tác với địa chỉ này.",
  404: "Không tìm thấy địa chỉ được yêu cầu.",
};

function errorMessage(error, action) {
  if (error?.status === 400 && action === "delete") {
    return "Bạn cần giữ lại ít nhất một địa chỉ. Hãy thêm địa chỉ khác trước khi xóa.";
  }
  return FRIENDLY_ERRORS[error?.status] || error?.message || "Có lỗi xảy ra. Vui lòng thử lại.";
}

export function useProfiles() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState("");

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const data = await getProfiles();
      setProfiles(Array.isArray(data) ? data : []);
      return data;
    } catch (requestError) {
      setError(errorMessage(requestError));
      return null;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => refresh());
  }, [refresh]);

  const run = useCallback(async (key, request, action) => {
    setPendingAction(key);
    setError("");
    try {
      await request();
      await refresh({ silent: true });
      return true;
    } catch (requestError) {
      setError(errorMessage(requestError, action));
      return false;
    } finally {
      setPendingAction("");
    }
  }, [refresh]);

  return {
    profiles,
    loading,
    error,
    pendingAction,
    refresh,
    create: (data) => run("create", () => createProfile(data), "create"),
    update: (id, data) => run(`update-${id}`, () => updateProfile(id, data), "update"),
    remove: (id) => run(`delete-${id}`, () => deleteProfile(id), "delete"),
    setDefault: (id) => run(`default-${id}`, () => setDefaultProfile(id), "default"),
  };
}
