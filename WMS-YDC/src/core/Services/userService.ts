import { UserAddDto, UserSlimDto } from "../types/Users";
import { apiClient } from "./apiClient";

export const userActions = {
  // جلب الكل
  getAll: () => 
    apiClient.get<UserSlimDto[]>("/Users/All"),

  // إضافة مستخدم جديد
  add: (data: UserAddDto) => 
    apiClient.post<UserAddDto>("/Users/Add", data),

  // تحديث مستخدم
  update: (id: number, data: Partial<UserAddDto>) => {
    const payload = { ...data, userID: id }; // دمج الـ ID مع البيانات المرسلة
    return apiClient.put<UserSlimDto>(`/Users/Update`, payload);
  },

  // حذف مستخدم
  delete: (id: number) => 
    apiClient.delete<void>(`/Users/Delete/${id}`),
};