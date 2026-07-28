import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import WarrantySupervisorView from "@/features/after-sales/components/WarrantySupervisorView";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";
import {
  ComplaintIntakeView,
  WarrantyIntakeView,
} from "@/features/customer-care/ui/AfterSalesIntakeViews";
import ComplaintManagementView, {
  renderAfterSalesTicketSubject,
} from "@/features/customer-care/ui/ComplaintManagementView";
import {
  getServiceTicketStatusLabel,
} from "@/features/customer-care/logic/model/customerCarePresentation";

export default function AfterSalesSection({
  activeId, can, canUseServiceViews, canUseSupervisorViews, ticketForm, setTicketForm,
  setSelectedOrderId, selectedCustomerId, setSelectedCustomerId, customers, filteredCustomers,
  selectedCustomerHistory, loadingCustomerHistory, loadCustomerHistory, onlineOrders,
  syncServiceOrderForm, getCustomerLabel, submitCustomerTicket, loading, returnWarrantyRows,
  Table, getTicketTypeLabel, dateTime, money, filteredServiceTickets, ticketStatusFilter,
  setTicketStatusFilter, updateCustomerTicketStatusAction, faultyProducts, setMessage,
}) {
  const [warrantyView, setWarrantyView] = useTaskView(["intake", "tracking"], "intake");
  const intakeContract = {
    ticketForm, setTicketForm, setSelectedOrderId, selectedCustomerId, setSelectedCustomerId,
    customers: filteredCustomers || customers || [], selectedCustomerHistory, loadingCustomerHistory,
    loadCustomerHistory, onlineOrders, syncServiceOrderForm, getCustomerLabel,
    submitCustomerTicket, loading, dateTime, money,
  };

  if (activeId === "warranty" && canUseServiceViews && !canUseSupervisorViews) {
    return <section className={styles.stack}><ComplaintIntakeView contract={intakeContract} /></section>;
  }

  if (activeId === "warranty") {
    return (
      <section className={styles.stack}>
        <WorkbenchSubnav activeId={warrantyView} ariaLabel="Chức năng đổi trả và bảo hành" items={[
          { id: "intake", label: "Tiếp nhận yêu cầu" },
          { id: "tracking", label: `Theo dõi yêu cầu (${returnWarrantyRows.length})` },
        ]} onSelect={setWarrantyView} />
        {warrantyView === "intake" ? <WarrantyIntakeView contract={intakeContract} /> : null}
        {warrantyView === "tracking" ? <section className={styles.panel}>
          <div className={styles.panelHeader}><div><h2>Trạng thái yêu cầu</h2><p>Theo dõi tất cả hồ sơ đổi trả và bảo hành bạn đã tiếp nhận.</p></div></div>
          <Table rows={returnWarrantyRows} columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
            { key: "order", label: "Đơn", render: (row) => `#${row.order?.id || row.posOrder?.id || row.orderId || row.posOrderId || "-"}` },
            { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
            { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
            { key: "reason", label: "Nội dung", render: renderAfterSalesTicketSubject },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
          ]} emptyText="Chưa có yêu cầu đổi trả hoặc bảo hành." />
        </section> : null}
      </section>
    );
  }

  if (activeId === "tickets" && canUseServiceViews && !canUseSupervisorViews) {
    return <section className={styles.stack}><ComplaintManagementView contract={{
      tickets: filteredServiceTickets, statusFilter: ticketStatusFilter,
      setStatusFilter: setTicketStatusFilter, updateStatus: updateCustomerTicketStatusAction,
      loading, Table, getCustomerLabel, getTicketTypeLabel, dateTime,
    }} /></section>;
  }

  if (activeId === "tickets" && canUseSupervisorViews) {
    return <WarrantySupervisorView contract={{ can, setMessage, faultyProducts, Table, getCustomerLabel, dateTime }} />;
  }

  return null;
}
