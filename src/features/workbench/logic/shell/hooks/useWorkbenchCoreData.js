import { useState } from "react";

export default function useWorkbenchCoreData() {
  const [overview, setOverview] = useState(null);
  const [branches, setBranches] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  return { overview, setOverview, branches, setBranches, warehouses, setWarehouses, notifications, setNotifications };
}
