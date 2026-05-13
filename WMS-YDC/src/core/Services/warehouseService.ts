import { Warehouse } from "../types/warehouse";
import { apiClient } from "./apiClient";

export const warehouseActions = {
  getAll: () => apiClient.get<Warehouse[]>("/Warehouses/All"),

  add: (data: Partial<Warehouse>) =>
    apiClient.post<Warehouse>("/Warehouses/Add", data),

  update: (id: number, data: Partial<Warehouse>) => {
    const payload = { ...data, warehouseID: id };
    return apiClient.put<Warehouse>(`/Warehouses/Update`, payload);
  },

  delete: (id: number) => 
    apiClient.delete<void>(`/Warehouses/Delete/${id}`),
};