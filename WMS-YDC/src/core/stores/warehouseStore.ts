import { create } from "zustand";
import { Warehouse } from "../types/warehouse";
import { warehouseActions } from "../Services/warehouseService";

interface WarehouseState {
  warehouses: Warehouse[];
  isLoading: boolean;
  fetchWarehouses: () => Promise<void>;
  setWarehouses: (warehouses: Warehouse[]) => void;
  addWarehouse: (warehouse: Warehouse) => void;
  updateWarehouse: (warehouse: Warehouse) => void;
  removeWarehouse: (id: number) => void;
  setLoading: (status: boolean) => void;
}

export const useWarehouseStore = create<WarehouseState>((set) => ({
  warehouses: [],
  isLoading: false,

  fetchWarehouses: async () => {
    set({ isLoading: true });
    try {
      const response = await warehouseActions.getAll();
      if (response.success && response.data) {
        set({ warehouses: response.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Error fetching warehouses:", error);
      set({ isLoading: false });
    }
  },

  setWarehouses: (warehouses) => set({ warehouses, isLoading: false }),

  addWarehouse: (warehouse) =>
    set((state) => ({ warehouses: [warehouse, ...state.warehouses] })),

  updateWarehouse: (updatedWarehouse) =>
    set((state) => ({
      warehouses: state.warehouses.map((w) =>
        w.warehouseID === updatedWarehouse.warehouseID ? updatedWarehouse : w,
      ),
    })),

  removeWarehouse: (id) =>
    set((state) => ({
      warehouses: state.warehouses.filter((w) => w.warehouseID !== id),
    })),

  setLoading: (status) => set({ isLoading: status }),
}));
