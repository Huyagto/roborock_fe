import Image from "next/image";
import { ExternalLink, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./OperationalSurface.module.css";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export default function InventoryEvidenceInput({
  file,
  onFileChange = () => {},
  disabled = false,
  label = "Ảnh minh chứng",
  existingEvidence = [],
  allowUpload = true,
}) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState({ file: null, url: "" });
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    if (!file) {
      if (inputRef.current) inputRef.current.value = "";
      return undefined;
    }
    let active = true;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (active) {
        setPreview({ file, url: String(reader.result || "") });
      }
    });
    reader.readAsDataURL(file);
    return () => {
      active = false;
      if (reader.readyState === FileReader.LOADING) reader.abort();
    };
  }, [file]);

  function clearFile() {
    setFileError("");
    onFileChange(null);
  }

  function chooseFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) {
      clearFile();
      return;
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(selected.type)) {
      setFileError("Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.");
      event.target.value = "";
      onFileChange(null);
      return;
    }
    if (selected.size > MAX_IMAGE_SIZE) {
      setFileError("Ảnh minh chứng không được vượt quá 5 MB.");
      event.target.value = "";
      onFileChange(null);
      return;
    }
    setFileError("");
    onFileChange(selected);
  }

  const savedEvidence = existingEvidence
    .map((item) => (typeof item === "string" ? { url: item } : item))
    .filter((item) => item?.url);
  const previewUrl = preview.file === file ? preview.url : "";

  return (
    <div className={styles.mediaUploadStack}>
      <strong>{label}{allowUpload ? " *" : ""}</strong>
      {allowUpload ? (
        <>
          <input
            ref={inputRef}
            className={styles.fileInput}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            capture="environment"
            onChange={chooseFile}
            disabled={disabled}
          />
          <p className={styles.fieldHint}>
            Chụp hoặc chọn ảnh JPG, PNG, WEBP, GIF; tối đa 5 MB.
          </p>
        </>
      ) : null}
      {allowUpload && fileError ? (
        <p className={styles.evidenceErrorText} role="alert">{fileError}</p>
      ) : null}
      {allowUpload && previewUrl ? (
        <div className={styles.evidenceGrid}>
          <article className={styles.evidenceCard}>
            <div className={styles.evidencePreview}>
              <Image
                src={previewUrl}
                alt="Ảnh minh chứng chờ tải lên"
                width={320}
                height={240}
                unoptimized
              />
            </div>
            <div className={styles.evidenceMeta}>
              <strong>{file.name}</strong>
              <button type="button" onClick={clearFile} disabled={disabled}>
                <Trash2 size={14} />
                Bỏ ảnh
              </button>
            </div>
          </article>
        </div>
      ) : null}
      {savedEvidence.length ? (
        <div className={styles.evidenceGrid}>
          {savedEvidence.map((item, index) => (
            <article
              className={styles.evidenceCard}
              key={item.id || item.url || index}
            >
              <a
                className={styles.evidencePreview}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                aria-label="Mở ảnh minh chứng"
              >
                <Image
                  src={item.url}
                  alt="Ảnh minh chứng đã lưu"
                  width={320}
                  height={240}
                  unoptimized
                />
              </a>
              <div className={styles.evidenceMeta}>
                <strong>Ảnh đã lưu</strong>
                <a href={item.url} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} />
                  Xem ảnh
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
