import { useState } from "react";

export default function useBodData() {
  const [bodSummary, setBodSummary] = useState(null);
  const [partners, setPartners] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [leads, setLeads] = useState([]);
  const [contracts, setContracts] = useState([]);
  return {
    bodSummary, setBodSummary, partners, setPartners, campaigns, setCampaigns,
    leads, setLeads, contracts, setContracts,
  };
}
