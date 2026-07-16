import { useState } from "react";

export default function useTechData() {
  const [diagnostics, setDiagnostics] = useState([]);
  return { diagnostics, setDiagnostics };
}
