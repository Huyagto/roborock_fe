import techApi from "@/features/after-sales/logic/technical/api/technicalGateway";

export function registerTechLoadTasks({ can, isMounted, queueTask, state }) {
  if (!can("repair.read")) return;
  queueTask("chẩn đoán kỹ thuật", () => techApi.getDiagnostics().then((data) => {
    if (isMounted()) state.setDiagnostics(data || []);
  }));
}
