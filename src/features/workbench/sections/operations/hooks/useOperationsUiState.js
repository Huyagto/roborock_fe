import { useState } from "react";

export default function useOperationsUiState() {
  const [branchReportNote, setBranchReportNote] = useState("");
  return { branchReportNote, setBranchReportNote };
}
