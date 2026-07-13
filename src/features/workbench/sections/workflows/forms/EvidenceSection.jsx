import { useState } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";

export default function EvidenceSection({ domain, row, busy, execute }) {
  const [url, setUrl] = useState("");
  async function save() { if (!url) return; await execute(async () => { if (domain === "afterSales") await workbenchApi.addAfterSalesEvidence(row.id, { type: "TECH_DIAGNOSIS", url }); else await workbenchApi.addSupplierReturnEvidence(row.id, { type: "SUPPLIER_DOCUMENT", url }); setUrl(""); }); }
  return <section><h4>Chứng từ</h4><label>URL ảnh hoặc tài liệu<input type="url" value={url} onChange={(event) => setUrl(event.target.value)} /></label><button type="button" disabled={busy || !url} onClick={save}>Lưu chứng từ</button><ul>{(row.evidence || []).map((item) => <li key={item.id}><a href={item.url} target="_blank" rel="noreferrer">{item.type}</a></li>)}</ul></section>;
}
