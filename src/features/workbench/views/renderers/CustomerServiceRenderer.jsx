import { Table } from "@/features/workbench/components/WorkbenchPrimitives";
import AfterSalesSection from "@/features/workbench/sections/service/AfterSalesSection";
import CustomerWorkbenchSection from "@/features/workbench/sections/service/CustomerWorkbenchSection";
import NotificationsSection from "@/features/workbench/sections/service/NotificationsSection";

export const CUSTOMER_SERVICE_SECTION_IDS = new Set(["tickets", "customers", "warranty", "notifications"]);

export default function CustomerServiceRenderer(props) {
  if (props.activeId === "tickets") {
    return <AfterSalesSection {...props} activeId="tickets" Table={Table} />;
  }
  if (props.activeId === "customers") return <CustomerWorkbenchSection {...props} Table={Table} />;
  if (props.activeId === "warranty") return <AfterSalesSection {...props} Table={Table} />;
  return (
    <NotificationsSection
      title="Thông báo nội bộ"
      description="Các thông báo liên quan đến đơn hàng, kho lấy hàng và phối hợp hậu mãi."
      notifications={props.notifications}
      getNotificationTitle={props.getNotificationTitle}
      getNotificationBody={props.getNotificationBody}
      dateTime={props.dateTime}
      markNotificationRead={props.markNotificationRead}
      markAllNotificationsRead={props.markAllNotificationsRead}
      loading={props.loading}
      onRefresh={props.refreshNotifications}
    />
  );
}
