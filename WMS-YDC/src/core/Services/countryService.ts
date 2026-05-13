// src/core/Services/countryService.ts
import { apiClient } from "./apiClient";
import { Country } from "../types/country";

export const countryActions = {
  // جلب كل الدول
  getAll: () => apiClient.get<Country[]>("/Countries/All"),

  // جلب دولة محددة إذا احتجت مستقبلاً
  getById: (id: number) => apiClient.get<Country>(`/Countries/GetByID/${id}`),
};
