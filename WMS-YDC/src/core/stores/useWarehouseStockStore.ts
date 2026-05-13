import { create } from "zustand";
import { WarehouseStock } from "../types/warehouseStock";
import { WarehouseStockService } from "../Services/WarehouseStockService";
import { AxiosError } from "axios";
import { ApiResponse } from "../Services/apiClient";

interface WarehouseStockState {
  stocks: WarehouseStock[];
  isLoading: boolean;
  fetchStocks: (force?: boolean) => Promise<void>;
  addStock: (
    data: Partial<WarehouseStock>,
  ) => Promise<{ success: boolean; message: string }>;
  updateStock: (
    id: number,
    data: Partial<WarehouseStock>,
  ) => Promise<{ success: boolean; message: string }>;
  deleteStock: (id: number) => Promise<{ success: boolean; message: string }>;
}

export const useWarehouseStockStore = create<WarehouseStockState>((set, get) => ({
  stocks: [],
  isLoading: false,

  fetchStocks: async (force = false) => {
    // تفعيل الكاش لمنع الطلبات المتكررة إلا عند الضرورة
    if (!force && get().stocks.length > 0) return;

    set({ isLoading: true });
    try {
      const response = await WarehouseStockService.getAll();
      if (response.success) {
        set({ stocks: response.data || [] });
      }
    } catch (error: unknown) {
      // التعامل مع الخطأ بصمت في الـ Fetch أو عرض Toast حسب الحاجة
      console.error("Fetch Stocks Failed:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addStock: async (data) => {
    set({ isLoading: true });
    try {
      const res = await WarehouseStockService.create(data);
      if (res.success) {
        await get().fetchStocks(true);
        set({ isLoading: false });
        return { success: true, message: res.message || "Success" };
      }
      set({ isLoading: false });
      return { success: false, message: res.message || "Failed" };
    } catch (error: unknown) {
      set({ isLoading: false });
      return handleAxiosError(error);
    }
  },

  updateStock: async (id, data) => {
    set({ isLoading: true });
    try {
      const res = await WarehouseStockService.update(id, data);
      if (res.success) {
        await get().fetchStocks(true);
        set({ isLoading: false });
        return { success: true, message: res.message || "Updated" };
      }
      set({ isLoading: false });
      return { success: false, message: res.message || "Update Failed" };
    } catch (error: unknown) {
      set({ isLoading: false });
      return handleAxiosError(error);
    }
  },

  deleteStock: async (id) => {
    try {
      const res = await WarehouseStockService.delete(id);
      if (res.success) {
        // Optimistic UI update
        set((state) => ({
          stocks: state.stocks.filter((s) => s.warehouseStockID !== id),
        }));
        return { success: true, message: res.message || "Deleted" };
      }
      return { success: false, message: res.message || "Delete Failed" };
    } catch (error: unknown) {
      return handleAxiosError(error);
    }
  },
}));

/**
 * دالة مساعدة لاستخراج رسائل الخطأ من Axios بشكل آمن (Type-Safe)
 */
function handleAxiosError(error: unknown): { success: false; message: string } {
  const axiosError = error as AxiosError<ApiResponse<null>>;
  
  // 1. خطأ قادم من السيرفر (Response Error)
  if (axiosError.response?.data) {
    return { 
      success: false, 
      message: axiosError.response.data.message || "Server Error" 
    };
  }
  
  // 2. خطأ في الشبكة (Network Error)
  if (axiosError.request) {
    return { success: false, message: "No response from server. Check your connection." };
  }
  
  // 3. خطأ غير معروف
  return { success: false, message: "An unexpected error occurred." };
}