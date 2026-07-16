import { useState } from "react";

export default function useTechForms() {
  const [techForm, setTechForm] = useState({
    diagnosticId: "", faultyProductId: "", issue: "", inspectionResult: "",
    classification: "TECHNICAL_ERROR", recommendation: "REPAIR", evidenceUrls: "",
    inspectionFormCode: "", status: "IN_PROGRESS", faultyStatus: "REPAIRING",
    escalationTarget: "STORE_SUPERVISOR", escalationNote: "",
  });
  return { techForm, setTechForm };
}
