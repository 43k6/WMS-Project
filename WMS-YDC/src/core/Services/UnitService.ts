/**
 * UnitService.ts
 * الوسيط بين الـ Store والـ API Client مع تحديد أنواع البيانات بدقة.
 */
import { Unit } from "../types/unit";
import { apiClient, ApiResponse } from "./apiClient";

export const UnitService = {
  // جلب الكل: الـ data داخل الـ ApiResponse ستكون مصفوفة Unit[]
  getAll: async (): Promise<ApiResponse<Unit[]>> => {
    return await apiClient.get<Unit[]>("/Units/All");
  },

  // إضافة: الـ data داخل الـ ApiResponse ستكون كائن Unit واحد
  create: async (data: Partial<Unit>): Promise<ApiResponse<Unit>> => {
    return await apiClient.post<Unit>("/Units/Add", data);
  },

  // تحديث
  update: async (
    id: number,
    data: Partial<Unit>,
  ): Promise<ApiResponse<Unit>> => {
    return await apiClient.put<Unit>(`/Units/Update`, data);
  },

  // حذف
  delete: async (id: number): Promise<ApiResponse<void>> => {
    return await apiClient.delete<void>(`/Units/Delete/${id}`);
  },
};
