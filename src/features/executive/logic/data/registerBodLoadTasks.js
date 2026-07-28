import bodApi from "@/features/executive/logic/api/executiveGateway";

export function registerBodLoadTasks({ capabilities, isMounted, queueTask, state }) {
  const { canReadAnalytics, canReadCampaigns, canReadContracts, canReadLeads, canReadPartners, canUseBodViews } = capabilities;
  if (!canUseBodViews || (!canReadPartners && !canReadCampaigns && !canReadLeads && !canReadContracts && !canReadAnalytics)) return;

  const assign = (label, request, setter, fallback) => queueTask(label, () => request().then((data) => {
    if (isMounted()) setter(data || fallback);
  }));
  assign("đối tác", bodApi.getPartners, state.setPartners, []);
  assign("chiến dịch", bodApi.getCampaigns, state.setCampaigns, []);
  assign("khách hàng tiềm năng", bodApi.getLeads, state.setLeads, []);
  assign("hợp đồng", bodApi.getContracts, state.setContracts, []);
  assign("hiệu suất", bodApi.getPerformanceSummary, state.setBodSummary, null);
}
