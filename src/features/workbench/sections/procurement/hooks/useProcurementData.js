import { useState } from "react";

export default function useProcurementData() {
  const [procurementRequests, setProcurementRequests] = useState([]);
  return { procurementRequests, setProcurementRequests };
}
