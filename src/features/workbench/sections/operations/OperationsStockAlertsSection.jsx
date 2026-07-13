import { AdminPanel, AdminPanelHeader, AdminStack } from "@/shared/ui/admin/AdminLayout";

export default function OperationsStockAlertsSection({ lowStockRows, operationsSlowMovingRows, Table, dateTime }) {
  return (
    <AdminStack>
      <AdminPanel>
        <AdminPanelHeader title="Cảnh báo sắp hết hàng" description="Tách riêng danh sách SKU còn ít hơn hoặc bằng 5 đơn vị để ops xử lý nhanh." />
        <Table
          rows={lowStockRows}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
            { key: "scope", label: "Phạm vi" },
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "faultyQuantity", label: "Lỗi" },
          ]}
          emptyText="Chưa có cảnh báo sắp hết hàng."
        />
      </AdminPanel>

      <AdminPanel>
        <AdminPanelHeader title="Báo cáo tồn kho chậm luân chuyển" description="Các SKU đứng kho lâu được tách riêng để ops lên phương án xả hoặc điều phối." />
        <Table
          rows={operationsSlowMovingRows}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
            { key: "scope", label: "Phạm vi" },
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "agingDays", label: "Số ngày đứng kho" },
            { key: "updatedAt", label: "Lần cuối", render: (row) => dateTime(row.updatedAt) },
          ]}
          emptyText="Chưa có SKU chậm luân chuyển trong phạm vi đang xem."
        />
      </AdminPanel>
    </AdminStack>
  );
}

