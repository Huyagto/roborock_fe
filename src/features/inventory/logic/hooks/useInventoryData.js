import { useState } from "react";

export default function useInventoryData() {
  const [inventory, setInventory] = useState([]);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [stocktakings, setStocktakings] = useState([]);
  const [faultyProducts, setFaultyProducts] = useState([]);
  const [pickRequests, setPickRequests] = useState([]);
  const [importReceipts, setImportReceipts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  return {
    inventory, setInventory, inventoryHistory, setInventoryHistory, transfers, setTransfers,
    stocktakings, setStocktakings, faultyProducts, setFaultyProducts, pickRequests, setPickRequests,
    importReceipts, setImportReceipts, suppliers, setSuppliers,
  };
}
