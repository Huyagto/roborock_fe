import { useState } from "react";

export default function usePosForms() {
  const [posSaleForm, setPosSaleForm] = useState({ branchId: "", paymentMethod: "CASH", note: "" });
  return { posSaleForm, setPosSaleForm };
}
