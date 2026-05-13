/**
 * categoryService.ts
 */
import { Category } from "../types/category";
import { apiClient, ApiResponse } from "./apiClient";

export const categoryService = {
  // جلب الكل
  getAll: async (): Promise<ApiResponse<Category[]>> => {
    // تأكد أن المسار مطابق للـ Backend
    return await apiClient.get<Category[]>("/Categories/All");
  },

  // إضافة
  create: async (
    categoryData: Partial<Category>,
  ): Promise<ApiResponse<Category>> => {
    return await apiClient.post<Category>("/Categories/Add", categoryData);
  },

  // تحديث
  update: async (
    id: number,
    categoryData: Partial<Category>,
  ): Promise<ApiResponse<Category>> => {
    // نضمن إرسال الـ ID داخل الكائن إذا كان الـ API يتطلبه في الـ Body
    const payload = { ...categoryData, categoryID: id };
    return await apiClient.put<Category>(`/Categories/Update`, payload);
  },

  // حذف
  delete: async (id: number): Promise<ApiResponse<void>> => {
    return await apiClient.delete<void>(`/Categories/Delete/${id}`);
  },
};
