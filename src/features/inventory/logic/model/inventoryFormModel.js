export const createTransferLine = (productId = "") => ({ productId: String(productId || ""), quantity: "1" });
export const createImportLine = (productId = "") => ({ productId: String(productId || ""), quantity: "1", importPrice: "" });
export const createStocktakingLine = (productId = "", systemQuantity = "0") => ({ productId: String(productId || ""), systemQuantity: String(systemQuantity || "0"), actualQuantity: String(systemQuantity || "0") });
export const INVENTORY_TABLE_PAGE_SIZE = 10;
