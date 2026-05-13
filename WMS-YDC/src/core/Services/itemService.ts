import { Item } from "../types/item";
import { apiClient, ApiResponse } from "./apiClient";

export const ItemService = {
  getAll: async (): Promise<ApiResponse<Item[]>> => {
    return await apiClient.get<Item[]>("/Items/All");
  },
  create: async (data: Partial<Item>): Promise<ApiResponse<Item>> => {
    return await apiClient.post<Item>("/Items/Add", data);
  },
  update: async (id: number, data: Partial<Item>): Promise<ApiResponse<Item>> => {
    return await apiClient.put<Item>(`/Items/Update`, { ...data, itemID: id });
  },
  delete: async (id: number): Promise<ApiResponse<void>> => {
    return await apiClient.delete<void>(`/Items/Delete/${id}`);
  },
};