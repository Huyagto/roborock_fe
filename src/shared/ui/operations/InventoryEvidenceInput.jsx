import Image from "next/image";
import { ExternalLink, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./OperationalSurface.module.css";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_COUNT = 10;
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

function fileKey(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export default function InventoryEvidenceInput({
  file,
  onFileChange = () => {},
  disabled = false,
  label = "Ảnh minh chứng",
  existingEvidence = [],
  allowUpload = true,
  multiple = false,
}) {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  const [fileError, setFileError] = useState("");
  const selectedFiles = useMemo(
    () => multiple
      ? (Array.isArray(file) ? file : [])
      : (file ? [file] : []),
    [file, multiple],
  );

  useEffect(() => {
    let active = true;
    const readers = [];
    if (!selectedFiles.length) {
      if (inputRef.current) inputRef.current.value = "";
      Promise.resolve().then(() => {
        if (active) setPreviews([]);
      });
      return () => {
        active = false;
      };
    }
    Promise.all(selectedFiles.map((selected) => new Promise((resolve) => {
      const reader = new FileReader();
      readers.push(reader);
      reader.addEventListener("load", () => resolve({ file: selected, url: String(reader.result || "") }));
      reader.addEventListener("error", () => resolve({ file: selected, url: "" }));
      reader.readAsDataURL(selected);
    }))).then((nextPreviews) => {
      if (active) setPreviews(nextPreviews.filter((preview) => preview.url));
    });
    return () => {
      active = false;
      readers.forEach((reader) => {
        if (reader.readyState === FileReader.LOADING) reader.abort();
      });
    };
  }, [selectedFiles]);

  function clearFile(targetFile) {
    setFileError("");
    if (!multiple) {
      onFileChange(null);
      return;
    }
    onFileChange(selectedFiles.filter((selected) => fileKey(selected) !== fileKey(targetFile)));
  }

  function chooseFile(event) {
    const incoming = Array.from(event.target.files || []);
    event.target.value = "";
    if (!incoming.length) return;
    const invalidType = incoming.find((selected) => !ACCEPTED_IMAGE_TYPES.includes(selected.type));
    if (invalidType) {
      setFileError("Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.");
      return;
    }
    const oversized = incoming.find((selected) => selected.size > MAX_IMAGE_SIZE);
    if (oversized) {
      setFileError("Mỗi ảnh minh chứng không được vượt quá 5 MB.");
      return;
    }
    if (!multiple) {
      setFileError("");
      onFileChange(incoming[0]);
      return;
    }
    const unique = new Map(selectedFiles.map((selected) => [fileKey(selected), selected]));
    incoming.forEach((selected) => unique.set(fileKey(selected), selected));
    const nextFiles = [...unique.values()];
    if (nextFiles.length > MAX_IMAGE_COUNT) {
      setFileError(`Chỉ được tải tối đa ${MAX_IMAGE_COUNT} ảnh minh chứng.`);
      return;
    }
    setFileError("");
    onFileChange(nextFiles);
  }

  const savedEvidence = existingEvidence
    .map((item) => (typeof item === "string" ? { url: item } : item))
    .filter((item) => item?.url);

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
            multiple={multiple}
            onChange={chooseFile}
            disabled={disabled}
          />
          <p className={styles.fieldHint}>
            {multiple
              ? `Chọn tối đa ${MAX_IMAGE_COUNT} ảnh JPG, PNG, WEBP hoặc GIF; mỗi ảnh tối đa 5 MB.`
              : "Chụp hoặc chọn ảnh JPG, PNG, WEBP, GIF; tối đa 5 MB."}
          </p>
        </>
      ) : null}
      {allowUpload && fileError ? (
        <p className={styles.evidenceErrorText} role="alert">{fileError}</p>
      ) : null}
      {allowUpload && previews.length ? (
        <div className={styles.evidenceGrid}>
          {previews.map((preview) => (
            <article className={styles.evidenceCard} key={fileKey(preview.file)}>
              <div className={styles.evidencePreview}>
                <Image
                  src={preview.url}
                  alt="Ảnh minh chứng chờ tải lên"
                  width={320}
                  height={240}
                  unoptimized
                />
              </div>
              <div className={styles.evidenceMeta}>
                <strong>{preview.file.name}</strong>
                <button type="button" onClick={() => clearFile(preview.file)} disabled={disabled}>
                  <Trash2 size={14} />
                  Bỏ ảnh
                </button>
              </div>
            </article>
          ))}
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