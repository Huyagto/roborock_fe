"use client";

import { useEffect, useRef, useState } from "react";
import { MoreVertical, Pencil, Star, Trash2 } from "lucide-react";
import styles from "../styles/profile-page/ProfilePage.module.css";

export default function AddressCardMenu({ profile, pendingAction, onEdit, onSetDefault, onDelete }) {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  return (
    <div ref={rootRef} className={styles.addressMenu}>
      <button type="button" className={styles.addressMenuTrigger} aria-label="Tùy chọn địa chỉ" onClick={() => setOpen((current) => !current)}>
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className={styles.addressMenuList} role="menu">
          {!profile.isDefault && (
            <button type="button" role="menuitem" disabled={Boolean(pendingAction)} onClick={() => { setOpen(false); onSetDefault(profile.id); }}>
              <Star size={14} /> Đặt mặc định
            </button>
          )}
          <button type="button" role="menuitem" disabled={Boolean(pendingAction)} onClick={() => { setOpen(false); onEdit(profile.id); }}>
            <Pencil size={14} /> Sửa
          </button>
          <button type="button" role="menuitem" className={styles.addressMenuDanger} disabled={Boolean(pendingAction)} onClick={() => { setOpen(false); onDelete(profile); }}>
            <Trash2 size={14} /> Xóa
          </button>
        </div>
      )}
    </div>
  );
}

