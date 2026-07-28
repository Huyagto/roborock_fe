import { getSourcingDecisionLabel } from "@/features/procurement/logic/model/procurementLabels";

export default function SourcingSnapshotSummary({ request }) {
  const snapshot = request.sourcingSnapshot;
  if (!snapshot) {
    return (
      <div>
        <strong>Chưa có dữ liệu kiểm tra nguồn</strong>
        <br />
        <small>Chưa đối chiếu tồn kho giữa các chi nhánh.</small>
      </div>
    );
  }
  const options = Array.isArray(snapshot.availability) ? snapshot.availability : [];
  const transferable = options.reduce((sum, item) => sum + Number(item.transferableQuantity || 0), 0);
  return <div><strong>{getSourcingDecisionLabel(request.sourcingDecision)}</strong><br /><span>{options.length} nguồn · {transferable} sản phẩm có thể điều phối</span>{request.sourcingJustification ? <><br /><small>{request.sourcingJustification}</small></> : null}</div>;
}
