import { create } from "zustand";
import { Item } from "../types/item";
import { ItemService } from "../Services/itemService";
import { ApiError } from "../Services/apiClient";
import axios from "axios";

interface ItemState {
  items: Item[];
  isLoading: boolean;
  fetchItems: (force?: boolean) => Promise<void>;
  addItem: (data: Partial<Item>) => Promise<{ success: boolean; message?: string }>;
  updateItem: (id: number, data: Partial<Item>) => Promise<{ success: boolean; message?: string }>;
  deleteItem: (id: number) => Promise<{ success: boolean; message?: string }>;
}

export const useItemStore = create<ItemState>((set, get) => ({
  items: [],
  isLoading: false,

  // جلب الأصناف مع معالجة حالة التحميل والأخطاء
  fetchItems: async (force = false) => {
    if (!force && get().items.length > 0) return;

    set({ isLoading: true });
    try {
      const response = await ItemService.getAll();
      if (response.success) {
        set({ items: response.data || [] });
      }
    } catch (error) {
      const apiError = error as ApiError;
      console.error("Fetch Items Error:", apiError.message);
      // في حالة الخطأ نضمن تصفير القائمة أو التعامل معها حسب الحاجة
      set({ items: [] });
    } finally {
      // يضمن توقف الأنيميشن حتى لو رجع السيرفر 404
      set({ isLoading: false });
    }
  },

// إضافة صنف جديد
addItem: async (data) => {
    set({ isLoading: true });
    try {
        const res = await ItemService.create(data);
        if (res.success) {
            await get().fetchItems(true);
        }
        return { success: res.success, message: res.message };
    } catch (error) {
        let errorMessage = "حدث خطأ غير متوقع";
        
        if (axios.isAxiosError(error)) {
            errorMessage = error.response?.data?.message || error.message;
        } else if (error instanceof Error) {
            errorMessage = error.message;
        }
        
        return { success: false, message: errorMessage };
    } finally {
        set({ isLoading: false });
    }
},

// تحديث صنف موجود
updateItem: async (id, data) => {
    set({ isLoading: true });
    try {
        const res = await ItemService.update(id, data);
        if (res.success) {
            await get().fetchItems(true);
        }
        return { success: res.success, message: res.message };
    } catch (error) {
        let errorMessage = "حدث خطأ أثناء التحديث";
        
        if (axios.isAxiosError(error)) {
            errorMessage = error.response?.data?.message || error.message;
        } else if (error instanceof Error) {
            errorMessage = error.message;
        }
        
        return { success: false, message: errorMessage };
    } finally {
        set({ isLoading: false });
    }
},

  // حذف صنف مع تحديث الحالة محلياً
  deleteItem: async (id) => {
    set({ isLoading: true });
    try {
      const res = await ItemService.delete(id);
      if (res.success) {
        set((state) => ({
          items: state.items.filter((i) => i.itemID !== id),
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