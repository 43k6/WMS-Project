import { create } from "zustand";
import { Unit } from "../types/unit";
import { UnitService } from "../Services/UnitService";

interface UnitState {
  units: Unit[];
  isLoading: boolean;

  // Actions
  fetchUnits: (force?: boolean) => Promise<void>;
  addUnit: (
    unit: Partial<Unit>,
  ) => Promise<{ success: boolean; message?: string }>;
  updateUnit: (
    id: number,
    unit: Partial<Unit>,
  ) => Promise<{ success: boolean; message?: string }>;
  deleteUnit: (id: number) => Promise<{ success: boolean; message?: string }>;
}

export const useUnitStore = create<UnitState>((set, get) => ({
  units: [],
  isLoading: false,

  fetchUnits: async (force = false) => {
    if (!force && get().units.length > 0) return;
    set({ isLoading: true });
    try {
      const response = await UnitService.getAll();
      if (response.success && response.data) {
        set({ units: response.data });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  addUnit: async (unitData) => {
    set({ isLoading: true });
    try {
      const response = await UnitService.create(unitData);
      if (response.success && response.data) {
        set((state) => ({
          units: [...state.units, response.data!],
        }));
        // نمرر الرسالة القادمة من السيرفر
        return { success: true, message: response.message };
      }
      return { success: false, message: response.message };
    } finally {
      set({ isLoading: false });
    }
  },

  updateUnit: async (id, unitData) => {
    set({ isLoading: true });
    try {
      const response = await UnitService.update(id, unitData);
      if (response.success && response.data) {
        set((state) => ({
          units: state.units.map((u) => (u.unitID === id ? response.data! : u)),
        }));
        // نمرر الرسالة القادمة من السيرفر
        return { success: true, message: response.message };
      }
      return { success: false, message: response.message };
    } finally {
      set({ isLoading: false });
    }
  },

  deleteUnit: async (id) => {
    try {
      const response = await UnitService.delete(id);
      if (response.success) {
        set((state) => ({
          units: state.units.filter((u) => u.unitID !== id),
        }));
        return { success: true, message: response.message };
      }
      return { success: false, message: response.message };
    } catch (error) {
      return { success: false, message: "حدث خطأ غير متوقع" };
    }
  },
}));
