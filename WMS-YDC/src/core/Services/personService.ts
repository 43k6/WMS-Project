// src/core/Services/Peopleervice.ts
import { Person } from "../types/person";
import { apiClient } from "./apiClient"; // تأكد من المسار

export const personActions = {
  getAll: () => apiClient.get<Person[]>("/People/All"),
  
  // نستخدم Partial<Person> للسماح بإرسال حقول محددة فقط
  add: (data: Partial<Person>) => 
    apiClient.post<Person>("/People/Add", data),
    
  update: (id: number, data: Partial<Person>) => 
    apiClient.put<Person>(`/People/Update/`, data),
    
  delete: (id: number) => 
    apiClient.delete<void>(`/People/Delete/${id}`),
};