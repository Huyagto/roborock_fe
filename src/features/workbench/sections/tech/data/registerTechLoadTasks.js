import techApi from "@/features/workbench/api/techApi";

export function registerTechLoadTasks({ can, isMounted, queueTask, state }) {
  if (!can("repair.read")) return;
  queueTask("chẩn đoán kỹ thuật", () => techApi.getDiagnostics().then((data) => {
    if (isMounted()) state.setDiagnostics(data || []);
  }));
}
