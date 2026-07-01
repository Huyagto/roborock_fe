"use client";

import { useEffect, useMemo, useState } from "react";
import AccessManagementPage from "@/features/permissions/views/AccessManagementPage";
import { permissionsApi } from "@/features/permissions/api";
import { useAuth } from "@/components/login/AuthContext";
import AdminWorkbenchShell from "@/features/workbench/layout/AdminWorkbenchShell";
import styles from "@/features/workbench/views/RoleWorkbenchPage.module.css";

const SYSTEM_ITEMS = [
  {
    id: "users",
    label: "Users",
    permissions: ["user.read", "user.update"],
  },
  {
    id: "access",
    label: "Roles & permissions",
    permissions: ["role.read", "permission.assign"],
  },
  {
    id: "branches",
    label: "Branches",
    permissions: ["branch.read", "user.update"],
  },
  {
    id: "logs",
    label: "System logs",
    permissions: ["audit_log.read"],
  },
  {
    id: "backups",
    label: "Backup & restore",
    permissions: ["system.setting.read"],
  },
];

function dateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function Table({ columns, rows, emptyText = "Chưa có dữ liệu." }) {
  if (!rows.length) return <div className={styles.emptyBox}>{emptyText}</div>;

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id || row.fileName || JSON.stringify(row)}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render ? column.render(row) : row[column.key] ?? "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SystemAdminPage() {
  const { user, logout } = useAuth();
  const [activeId, setActiveId] = useState("users");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [backups, setBackups] = useState([]);
  const [userForm, setUserForm] = useState({
    fullName: "",
    email: "",
    password: "",
    roleId: "",
    status: "ACTIVE",
    branchIds: [],
  });
  const [userEdit, setUserEdit] = useState({
    userId: "",
    fullName: "",
    email: "",
    password: "",
    roleId: "",
    status: "ACTIVE",
    branchIds: [],
  });
  const [branchForm, setBranchForm] = useState({
    id: "",
    name: "",
    address: "",
    city: "",
    district: "",
    phone: "",
    email: "",
    openingHours: "",
    managerId: "",
    sortOrder: "0",
    status: "ACTIVE",
  });

  const pageTitle = useMemo(() => {
    return SYSTEM_ITEMS.find((item) => item.id === activeId)?.label || "System admin";
  }, [activeId]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [nextUsers, nextRoles, nextBranches, nextLoginLogs, nextActivityLogs, nextErrorLogs, nextBackups] = await Promise.all([
        permissionsApi.listUsers({ scope: "backoffice" }),
        permissionsApi.listRoles(),
        permissionsApi.listBranches(),
        permissionsApi.listLoginLogs({ limit: 20, page: 1 }),
        permissionsApi.listActivityLogs({ limit: 20, page: 1 }),
        permissionsApi.listErrorLogs({ limit: 20 }),
        permissionsApi.listSystemBackups(),
      ]);
      setUsers(nextUsers || []);
      setRoles(nextRoles || []);
      setBranches(nextBranches || []);
      setLoginLogs(nextLoginLogs?.items || []);
      setActivityLogs(nextActivityLogs?.items || []);
      setErrorLogs(nextErrorLogs?.items || []);
      setBackups(nextBackups || []);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const managerOptions = useMemo(
    () => users.filter((item) => item.role?.name !== "CUSTOMER"),
    [users],
  );

  const canAssignBranchesForRole = (roleId) => {
    const roleName = roles.find((item) => String(item.id) === String(roleId))?.name || "";
    return ["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"].includes(roleName);
  };

  const startUserEdit = (row) => {
    setUserEdit({
      userId: String(row.id),
      fullName: row.fullName || "",
      email: row.email || "",
      password: "",
      roleId: String(row.role?.id || ""),
      status: row.status || "ACTIVE",
      branchIds: row.branches?.map((branch) => Number(branch.id)) || [],
    });
  };

  const cancelUserEdit = () => {
    setUserEdit({
      userId: "",
      fullName: "",
      email: "",
      password: "",
      roleId: "",
      status: "ACTIVE",
      branchIds: [],
    });
  };

  const toggleUserBranch = (branchId) => {
    setUserEdit((current) => ({
      ...current,
      branchIds: current.branchIds.includes(Number(branchId))
        ? current.branchIds.filter((item) => item !== Number(branchId))
        : [...current.branchIds, Number(branchId)],
    }));
  };

  const saveUserEdit = async () => {
    if (!userEdit.userId || !userEdit.roleId) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      let updatedUser = await permissionsApi.updateUser(userEdit.userId, {
        fullName: userEdit.fullName,
        email: userEdit.email,
        status: userEdit.status,
        ...(userEdit.password ? { password: userEdit.password } : {}),
      });
      updatedUser = await permissionsApi.updateUserRole(userEdit.userId, Number(userEdit.roleId));
      updatedUser = await permissionsApi.replaceUserBranches(
        userEdit.userId,
        canAssignBranchesForRole(userEdit.roleId) ? userEdit.branchIds : [],
      );
      setUsers((current) => current.map((item) => (String(item.id) === String(updatedUser.id) ? updatedUser : item)));
      setMessage("Đã cập nhật tài khoản người dùng.");
      cancelUserEdit();
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (row) => {
    const nextStatus = row.status === "ACTIVE" ? "BANNED" : "ACTIVE";
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const updated = await permissionsApi.updateUser(row.id, { status: nextStatus });
      setUsers((current) => current.map((item) => (String(item.id) === String(updated.id) ? updated : item)));
      setMessage(nextStatus === "ACTIVE" ? "Đã mở khóa tài khoản." : "Đã khóa tài khoản.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const submitUserCreate = async () => {
    if (!userForm.roleId) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const created = await permissionsApi.createUser({
        ...userForm,
        roleId: Number(userForm.roleId),
        branchIds: canAssignBranchesForRole(userForm.roleId) ? userForm.branchIds : [],
      });
      setUsers((current) => [created, ...current]);
      setUserForm({
        fullName: "",
        email: "",
        password: "",
        roleId: "",
        status: "ACTIVE",
        branchIds: [],
      });
      setMessage("Đã tạo tài khoản người dùng.");
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const submitBranch = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        name: branchForm.name,
        address: branchForm.address,
        city: branchForm.city,
        district: branchForm.district,
        phone: branchForm.phone,
        email: branchForm.email,
        openingHours: branchForm.openingHours,
        managerId: branchForm.managerId ? Number(branchForm.managerId) : undefined,
        sortOrder: Number(branchForm.sortOrder || 0),
        status: branchForm.status,
      };
      if (branchForm.id) {
        await permissionsApi.updateBranch(branchForm.id, payload);
        setMessage("Đã cập nhật chi nhánh.");
      } else {
        await permissionsApi.createBranch(payload);
        setMessage("Đã tạo chi nhánh mới.");
      }
      setBranchForm({
        id: "",
        name: "",
        address: "",
        city: "",
        district: "",
        phone: "",
        email: "",
        openingHours: "",
        managerId: "",
        sortOrder: "0",
        status: "ACTIVE",
      });
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const startBranchEdit = (branch) => {
    setBranchForm({
      id: String(branch.id),
      name: branch.name || "",
      address: branch.address || "",
      city: branch.city || "",
      district: branch.district || "",
      phone: branch.phone || "",
      email: branch.email || "",
      openingHours: branch.openingHours || "",
      managerId: String(branch.manager?.id || ""),
      sortOrder: String(branch.sortOrder || 0),
      status: branch.status || "ACTIVE",
    });
  };

  const toggleBranchStatus = async (branch) => {
    const nextStatus = branch.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await permissionsApi.updateBranch(branch.id, { status: nextStatus });
      setMessage(nextStatus === "ACTIVE" ? "Đã mở lại chi nhánh." : "Đã tạm ngưng chi nhánh.");
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const createBackup = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const created = await permissionsApi.createSystemBackup();
      setMessage(`Đã tạo backup ${created.fileName}.`);
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const restoreBackup = async (fileName) => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await permissionsApi.restoreSystemBackup(fileName);
      setMessage(`Đã restore backup ${fileName}.`);
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  };

  const renderUsers = () => (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo tài khoản người dùng</h2>
            <p>System Admin có thể tạo, chỉnh sửa, khóa hoặc mở khóa tài khoản và gán role/chi nhánh.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Họ tên
            <input value={userForm.fullName} onChange={(event) => setUserForm((current) => ({ ...current, fullName: event.target.value }))} />
          </label>
          <label>
            Email
            <input value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} />
          </label>
          <label>
            Mật khẩu
            <input type="password" value={userForm.password} onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))} />
          </label>
          <label>
            Role
            <select value={userForm.roleId} onChange={(event) => setUserForm((current) => ({ ...current, roleId: event.target.value, branchIds: [] }))}>
              <option value="">Chọn role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
          <label>
            Trạng thái
            <select value={userForm.status} onChange={(event) => setUserForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="BANNED">BANNED</option>
            </select>
          </label>
          {canAssignBranchesForRole(userForm.roleId) ? (
            <div className={styles.fullSpan}>
              <span>Chi nhánh phụ trách</span>
              <div className={styles.checkboxGrid}>
                {branches.map((branch) => {
                  const checked = userForm.branchIds.includes(Number(branch.id));
                  return (
                    <label key={branch.id} className={styles.checkboxItem}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setUserForm((current) => ({
                          ...current,
                          branchIds: checked
                            ? current.branchIds.filter((item) => item !== Number(branch.id))
                            : [...current.branchIds, Number(branch.id)],
                        }))}
                      />
                      <span>{branch.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}
          <div className={styles.formActions}>
            <button type="button" onClick={submitUserCreate} disabled={loading}>Tạo tài khoản</button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý tài khoản người dùng</h2>
            <p>Chỉnh sửa hồ sơ, role, trạng thái và chi nhánh phụ trách của toàn bộ user backoffice.</p>
          </div>
        </div>
        <Table
          rows={users}
          columns={[
            {
              key: "fullName",
              label: "Họ tên",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? <input className={styles.inlineSelect} value={userEdit.fullName} onChange={(event) => setUserEdit((current) => ({ ...current, fullName: event.target.value }))} />
                : row.fullName,
            },
            {
              key: "email",
              label: "Email",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? <input className={styles.inlineSelect} value={userEdit.email} onChange={(event) => setUserEdit((current) => ({ ...current, email: event.target.value }))} />
                : row.email,
            },
            {
              key: "role",
              label: "Role",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? (
                  <select className={styles.inlineSelect} value={userEdit.roleId} onChange={(event) => setUserEdit((current) => ({ ...current, roleId: event.target.value, branchIds: [] }))}>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                )
                : row.role?.name || "-",
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? (
                  <select className={styles.inlineSelect} value={userEdit.status} onChange={(event) => setUserEdit((current) => ({ ...current, status: event.target.value }))}>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="BANNED">BANNED</option>
                  </select>
                )
                : row.status,
            },
            {
              key: "branches",
              label: "Chi nhánh",
              render: (row) => String(row.id) === String(userEdit.userId) && canAssignBranchesForRole(userEdit.roleId)
                ? (
                  <div className={styles.checkboxGrid}>
                    {branches.map((branch) => (
                      <label key={branch.id} className={styles.checkboxItem}>
                        <input type="checkbox" checked={userEdit.branchIds.includes(Number(branch.id))} onChange={() => toggleUserBranch(branch.id)} />
                        <span>{branch.name}</span>
                      </label>
                    ))}
                  </div>
                )
                : row.branches?.map((branch) => branch.name).join(", ") || "-",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {String(row.id) === String(userEdit.userId) ? (
                    <>
                      <button type="button" onClick={saveUserEdit} disabled={loading}>Lưu</button>
                      <button type="button" onClick={cancelUserEdit} disabled={loading}>Hủy</button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => startUserEdit(row)} disabled={loading}>Sửa</button>
                      <button type="button" onClick={() => toggleUserStatus(row)} disabled={loading}>
                        {row.status === "ACTIVE" ? "Khóa" : "Mở khóa"}
                      </button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có tài khoản nào."
        />
      </section>
    </section>
  );

  const renderBranches = () => (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý chi nhánh</h2>
            <p>Tạo, chỉnh sửa và đóng/mở chi nhánh trong hệ thống.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Tên chi nhánh
            <input value={branchForm.name} onChange={(event) => setBranchForm((current) => ({ ...current, name: event.target.value }))} />
          </label>
          <label>
            Địa chỉ
            <input value={branchForm.address} onChange={(event) => setBranchForm((current) => ({ ...current, address: event.target.value }))} />
          </label>
          <label>
            Thành phố
            <input value={branchForm.city} onChange={(event) => setBranchForm((current) => ({ ...current, city: event.target.value }))} />
          </label>
          <label>
            Quận/Huyện
            <input value={branchForm.district} onChange={(event) => setBranchForm((current) => ({ ...current, district: event.target.value }))} />
          </label>
          <label>
            Điện thoại
            <input value={branchForm.phone} onChange={(event) => setBranchForm((current) => ({ ...current, phone: event.target.value }))} />
          </label>
          <label>
            Email
            <input value={branchForm.email} onChange={(event) => setBranchForm((current) => ({ ...current, email: event.target.value }))} />
          </label>
          <label>
            Giờ mở cửa
            <input value={branchForm.openingHours} onChange={(event) => setBranchForm((current) => ({ ...current, openingHours: event.target.value }))} />
          </label>
          <label>
            Quản lý
            <select value={branchForm.managerId} onChange={(event) => setBranchForm((current) => ({ ...current, managerId: event.target.value }))}>
              <option value="">Chưa gán</option>
              {managerOptions.map((item) => (
                <option key={item.id} value={item.id}>{item.fullName} - {item.email}</option>
              ))}
            </select>
          </label>
          <label>
            Thứ tự
            <input type="number" min="0" value={branchForm.sortOrder} onChange={(event) => setBranchForm((current) => ({ ...current, sortOrder: event.target.value }))} />
          </label>
          <label>
            Trạng thái
            <select value={branchForm.status} onChange={(event) => setBranchForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitBranch} disabled={loading}>{branchForm.id ? "Lưu chi nhánh" : "Tạo chi nhánh"}</button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách chi nhánh</h2>
            <p>Xem trạng thái hoạt động, người quản lý và kho gắn với mỗi chi nhánh.</p>
          </div>
        </div>
        <Table
          rows={branches}
          columns={[
            { key: "name", label: "Chi nhánh" },
            { key: "address", label: "Địa chỉ" },
            { key: "manager", label: "Quản lý", render: (row) => row.manager?.fullName || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "warehouses", label: "Kho", render: (row) => row.warehouses?.map((warehouse) => warehouse.name).join(", ") || "-" },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => startBranchEdit(row)} disabled={loading}>Sửa</button>
                  <button type="button" onClick={() => toggleBranchStatus(row)} disabled={loading}>
                    {row.status === "ACTIVE" ? "Đóng" : "Mở"}
                  </button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có chi nhánh nào."
        />
      </section>
    </section>
  );

  const renderLogs = () => (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Login log</h2>
            <p>Phiên đăng nhập được tổng hợp từ refresh token và trạng thái còn hiệu lực của từng phiên.</p>
          </div>
        </div>
        <Table
          rows={loginLogs}
          columns={[
            { key: "createdAt", label: "Đăng nhập lúc", render: (row) => dateTime(row.createdAt) },
            { key: "user", label: "Người dùng", render: (row) => row.user?.email || "-" },
            { key: "role", label: "Role", render: (row) => row.user?.role?.name || "-" },
            { key: "status", label: "Trạng thái phiên" },
            { key: "ipAddress", label: "IP" },
            { key: "userAgent", label: "User agent", render: (row) => row.userAgent || "-" },
          ]}
          emptyText="Chưa có login log."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Activity log / Audit log</h2>
            <p>Toàn bộ thao tác hệ thống quan trọng được ghi nhận để truy vết.</p>
          </div>
        </div>
        <Table
          rows={activityLogs}
          columns={[
            { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
            { key: "module", label: "Module" },
            { key: "action", label: "Action" },
            { key: "user", label: "Người thao tác", render: (row) => row.user?.email || "-" },
            { key: "description", label: "Mô tả" },
          ]}
          emptyText="Chưa có activity log."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Error log</h2>
            <p>Lỗi runtime backend được ghi ra file để System Admin theo dõi.</p>
          </div>
        </div>
        <Table
          rows={errorLogs}
          columns={[
            { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
            { key: "status", label: "HTTP" },
            { key: "path", label: "Đường dẫn" },
            { key: "code", label: "Code" },
            { key: "message", label: "Thông báo" },
          ]}
          emptyText="Chưa có error log."
        />
      </section>
    </section>
  );

  const renderBackups = () => (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Backup dữ liệu hệ thống</h2>
            <p>Tạo snapshot JSON toàn bộ bảng public để lưu trữ và phục hồi khi cần.</p>
          </div>
          <button type="button" onClick={createBackup} disabled={loading}>Tạo backup</button>
        </div>
        <Table
          rows={backups}
          columns={[
            { key: "fileName", label: "Tên file" },
            { key: "sizeBytes", label: "Dung lượng", render: (row) => row.sizeBytes?.toLocaleString("vi-VN") || "0" },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Khôi phục",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => restoreBackup(row.fileName)} disabled={loading}>Restore</button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có file backup nào."
        />
      </section>
    </section>
  );

  return (
    <AdminWorkbenchShell
      user={user}
      items={SYSTEM_ITEMS}
      activeId={activeId}
      onSelect={setActiveId}
      onLogout={logout}
      pageTitle={pageTitle}
      renderContent={() => (
        <section className={styles.page}>
          {message ? <div className={styles.successBox}>{message}</div> : null}
          {error ? <div className={styles.errorBox}>{error}</div> : null}
          {activeId === "users" ? renderUsers() : null}
          {activeId === "access" ? <AccessManagementPage initialView="roles" userGroup="all" hideLogout /> : null}
          {activeId === "branches" ? renderBranches() : null}
          {activeId === "logs" ? renderLogs() : null}
          {activeId === "backups" ? renderBackups() : null}
        </section>
      )}
    />
  );
}
