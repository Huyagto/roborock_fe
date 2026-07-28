import { useState } from "react";

export default function useCustomerCareForms() {
  const [customerForm, setCustomerForm] = useState({ id: "", fullName: "", phone: "", email: "", loyaltyTier: "", note: "" });
  const [ticketForm, setTicketForm] = useState({
    orderId: "", posOrderId: "", orderItemId: "", productId: "", customerId: "",
    type: "RETURN", componentType: "MAIN_DEVICE", requestedQuantity: "1", serialNumber: "",
    originalBoxIntact: false, sealIntact: true, unauthorizedRepair: false, reason: "", note: "",
  });
  const [serviceOrderForm, setServiceOrderForm] = useState({
    customerName: "", customerPhone: "", customerEmail: "", shippingAddressLine: "", note: "",
    branchId: "", trackingNumber: "",
  });
  return { customerForm, setCustomerForm, ticketForm, setTicketForm, serviceOrderForm, setServiceOrderForm };
}
