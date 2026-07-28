import { useMemo, useState } from "react";
import { filterPermissionModules, filterRoles, filterUsers } from "./accessManagementModel";

export default function useAccessManagementSelection({ roles, permissionTree, users, userGroup }) {
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUserRoleId, setSelectedUserRoleId] = useState("");
  const [roleSearch, setRoleSearch] = useState("");
  const [permissionSearch, setPermissionSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");

  const selectedRole = useMemo(() => roles.find((role) => String(role.id) === String(selectedRoleId)) || null, [roles, selectedRoleId]);
  const filteredRoles = useMemo(() => filterRoles(roles, roleSearch), [roleSearch, roles]);
  const filteredPermissionModules = useMemo(() => filterPermissionModules(permissionTree, permissionSearch), [permissionSearch, permissionTree]);
  const filteredUsers = useMemo(() => filterUsers(users, { search: userSearch, roleName: userRoleFilter, userGroup }).filter((item) => item.role?.name !== "SYSTEM_ADMIN"), [userGroup, userRoleFilter, userSearch, users]);
  const assignableRoles = useMemo(() => roles.filter((role) => role.name !== "SYSTEM_ADMIN"), [roles]);
  const protectedRole = selectedRole?.name === "SYSTEM_ADMIN";

  function selectRole(role) {
    setSelectedRoleId(role.id);
    setSelectedPermissions(role.permissions?.map((permission) => permission.key || permission.code) || []);
  }
  function selectUser(userId) {
    const nextUser = users.find((item) => String(item.id) === String(userId));
    setSelectedUserId(userId);
    setSelectedUserRoleId(nextUser?.role?.id || "");
  }
  function togglePermission(permissionKey) {
    if (protectedRole) return;
    setSelectedPermissions((current) => current.includes(permissionKey) ? current.filter((item) => item !== permissionKey) : [...current, permissionKey]);
  }
  function toggleModulePermissions(module) {
    if (protectedRole) return;
    const keys = module.permissions.map((permission) => permission.key || permission.code);
    setSelectedPermissions((current) => keys.every((key) => current.includes(key)) ? current.filter((key) => !keys.includes(key)) : [...new Set([...current, ...keys])]);
  }

  return { assignableRoles, filteredPermissionModules, filteredRoles, filteredUsers, permissionSearch, protectedRole, roleSearch, selectedPermissions, selectedRole, selectedRoleId, selectedUserId, selectedUserRoleId, setPermissionSearch, setRoleSearch, setSelectedPermissions, setSelectedRoleId, setSelectedUserRoleId, setUserRoleFilter, setUserSearch, selectRole, selectUser, toggleModulePermissions, togglePermission, userRoleFilter, userSearch };
}
