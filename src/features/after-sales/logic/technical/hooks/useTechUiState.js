import { useState } from "react";

export default function useTechUiState() {
  const [selectedTechTicketId, setSelectedTechTicketId] = useState("");
  return { selectedTechTicketId, setSelectedTechTicketId };
}
