import { useState } from "react";

export default function usePosData() {
  const [posOrders, setPosOrders] = useState([]);
  return { posOrders, setPosOrders };
}
