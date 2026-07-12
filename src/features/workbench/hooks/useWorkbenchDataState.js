import { useState } from "react";

export default function useWorkbenchDataState() {
  const [overview, setOverview] = useState(null);
  const [branches, setBranches] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [stocktakings, setStocktakings] = useState([]);
  const [faultyProducts, setFaultyProducts] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [posOrders, setPosOrders] = useState([]);
  const [pickRequests, setPickRequests] = useState([]);
  const [importReceipts, setImportReceipts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [procurementRequests, setProcurementRequests] = useState([]);
  const [onlineOrders, setOnlineOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bodSummary, setBodSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLogPagination, setAuditLogPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [partners, setPartners] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [leads, setLeads] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [diagnostics, setDiagnostics] = useState([]);
  const [parts, setParts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [customerTickets, setCustomerTickets] = useState([]);

  return {
    overview, setOverview, branches, setBranches, warehouses, setWarehouses,
    inventory, setInventory, inventoryHistory, setInventoryHistory, transfers, setTransfers,
    stocktakings, setStocktakings, faultyProducts, setFaultyProducts, shifts, setShifts,
    posOrders, setPosOrders, pickRequests, setPickRequests, importReceipts, setImportReceipts,
    suppliers, setSuppliers, procurementRequests, setProcurementRequests,
    onlineOrders, setOnlineOrders, customers, setCustomers, bodSummary, setBodSummary,
    users, setUsers, roles, setRoles, auditLogs, setAuditLogs,
    auditLogPagination, setAuditLogPagination, partners, setPartners, campaigns, setCampaigns,
    leads, setLeads, contracts, setContracts, appointments, setAppointments,
    diagnostics, setDiagnostics, parts, setParts, notifications, setNotifications,
    customerTickets, setCustomerTickets,
  };
}
