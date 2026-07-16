import { useState } from "react";

export default function useServiceData() {
  const [onlineOrders, setOnlineOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerTickets, setCustomerTickets] = useState([]);
  return { onlineOrders, setOnlineOrders, customers, setCustomers, customerTickets, setCustomerTickets };
}
