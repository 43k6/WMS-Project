import { create } from "zustand";
import { categoryService } from "../Services/categoryService";
import { ApiError } from "../Services/apiClient";
import { Category } from "../types/category";

interface CategoryState {
  categories: Category[];
  isLoading: boolean;
  fetchCategories: (force?: boolean) => Promise<void>;
  addCategory: (data: Partial<Category>) => Promise<{ success: boolean; message?: string }>;
  updateCategory: (id: number, data: Partial<Category>) => Promise<{ success: boolean; message?: string }>;
  deleteCategory: (id: number) => Promise<{ success: boolean; message?: string }>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,

  // جلب البيانات مع خاصية force لإجبار التحديث
  fetchCategories: async (force = false) => {
    if (!force && get().categories.length > 0) return;
    
    set({ isLoading: true });
    try {
      const response = await categoryService.getAll();
      if (response.success) {
        set({ categories: response.data || [] });
      }
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Fetch Categories Error:", apiError.message);
    } finally {
      set({ isLoading: false });
    }
  },

  // إضافة فئة جديدة
  addCategory: async (categoryData) => {
    set({ isLoading: true });
    try {
      const res = await categoryService.create(categoryData);
      if (res.success) {
        // تحديث القائمة محلياً أو إعادة الجلب
        await get().fetchCategories(true);
      }
      return { success: res.success, message: res.message };
    } catch (error) {
      const apiError = error as ApiError;
      return { success: false, message: apiError.message || "حدث خطأ غير متوقع" };
    } finally {
      set({ isLoading: false });
    }
  },

  // تحديث فئة موجودة
  updateCategory: async (id, categoryData) => {
    set({ isLoading: true });
    try {
      const res = await categoryService.update(id, categoryData);
      if (res.success) {
        await get().fetchCategories(true);
      }
      return { success: res.success, message: res.message };
    } catch (error) {
      const apiError = error as ApiError;
      return { success: false, message: apiError.message || "حدث خطأ أثناء التحديث" };
    } finally {
      set({ isLoading: false });
    }
  },

  // حذف فئة
  deleteCategory: async (id) => {
    set({ isLoading: true });
    try {
      const res = await categoryService.delete(id);
      if (res.success) {
        set((state) => ({
          categories: state.categories.filter((c) => c.categoryID !== id),
        }));
      }
      return { success: res.success, message: res.message };
    } catch (error) {
      const apiError = error as ApiError;
      return { success: false, message: apiError.message || "حدث خطأ أثناء الحذف" };
    } finally {
      set({ isLoading: false });
    }
  },
}));