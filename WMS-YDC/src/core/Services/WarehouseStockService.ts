import { WarehouseStock } from "../types/warehouseStock";
import { apiClient, ApiResponse } from "./apiClient";

export const WarehouseStockService = {
  getAll: () => 
    apiClient.get<WarehouseStock[]>("/WarehouseStocks/All"),

  create: (data: Partial<WarehouseStock>) =>
    apiClient.post<WarehouseStock>("/WarehouseStocks/Add", data),

  update: (id: number, data: Partial<WarehouseStock>) =>
    apiClient.put<WarehouseStock>(`/WarehouseStocks/Update`, { ...data, warehouseStockID: id }),

  delete: (id: number) =>
    apiClient.delete<null>(`/WarehouseStocks/Delete/${id}`),
};