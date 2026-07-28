import { useState } from "react";

export default function useOperationsForms() {
  const [opsFaultyEscalation, setOpsFaultyEscalation] = useState({ faultyProductId: "", note: "" });
  return { opsFaultyEscalation, setOpsFaultyEscalation };
}
