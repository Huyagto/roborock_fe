"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import styles from "../../styles/WorkflowCaseDetail.module.css";

export default function EvidenceSection({ domain, row, busy, execute, canUpload = false }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  function clearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl("");
    setFileError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  function chooseFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return clearFile();
    if (!selected.type.startsWith("image/")) { clearFile(); setFileError("Chỉ được tải lên tệp hình ảnh."); return; }
    if (selected.size > 5 * 1024 * 1024) { clearFile(); setFileError("Ảnh chứng từ không được vượt quá 5 MB."); return; }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFileError("");
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function save() {
    if (!file) return;
    await execute(async () => {
      if (domain === "afterSales") await workflowApi.uploadAfterSalesEvidenceImage(row.id, file);
      else await workflowApi.uploadSupplierReturnEvidenceImage(row.id, file);
      clearFile();
    }, "Đã tải ảnh chứng từ tiếp nhận.");
  }

  return <section className={domain === "afterSales" ? styles.receiptEvidenceSection : undefined}>
    <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>Chứng từ</span><h4>{domain === "afterSales" ? "Ảnh chứng từ tiếp nhận" : "Chứng từ"}</h4></div>{domain === "afterSales" ? <small className={styles.requiredBadge}>Bắt buộc</small> : null}</div>
    {canUpload ? <><label className={styles.evidenceUpload}>
      <span>Chọn ảnh sản phẩm khi tiếp nhận</span>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={chooseFile} disabled={busy} />
      <small>Hỗ trợ JPG, PNG, WEBP hoặc GIF; tối đa 5 MB.</small>
    </label>
    {fileError ? <p className={styles.evidenceError} role="alert">{fileError}</p> : null}
    {previewUrl ? <div className={styles.evidencePending}>
      <Image src={previewUrl} alt="Ảnh chứng từ chờ tải lên" width={240} height={160} unoptimized />
      <div><strong>{file.name}</strong><span>{(file.size / 1024).toFixed(1)} KB</span></div>
      <button type="button" className={styles.evidenceRemove} disabled={busy} onClick={clearFile}>Bỏ ảnh</button>
    </div> : null}
    <button type="button" disabled={busy || !file} onClick={save}>{domain === "afterSales" ? "Lưu ảnh tiếp nhận" : "Tải ảnh chứng từ"}</button></> : null}
    {(row.evidence || []).length ? <div className={styles.evidenceList}>
      {(row.evidence || []).map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className={styles.evidenceItem}>
        <Image src={item.url} alt="Ảnh chứng từ" width={180} height={120} unoptimized />
        <span>Xem ảnh chứng từ</span>
      </a>)}
    </div> : <p className={styles.evidenceEmpty}>Chưa có ảnh chứng từ tiếp nhận.</p>}
  </section>;
}
