// src/core/stores/countryStore.ts
import { create } from "zustand";
import { Country } from "../types/country";
import { countryActions } from "../Services/countryService";

interface CountryState {
  countries: Country[];
  isLoading: boolean;
  fetchCountries: () => Promise<void>;
}

export const useCountryStore = create<CountryState>((set, get) => ({
  countries: [],
  isLoading: false,

  fetchCountries: async () => {
    // إذا كانت الدول موجودة مسبقاً لا داعي لجلبها مرة أخرى
    if (get().countries.length > 0) return;

    set({ isLoading: true });
    try {
      const response = await countryActions.getAll();
      if (response.success && response.data) {
        set({ countries: response.data });
      }
    } finally {
      set({ isLoading: false });
    }
  },
}));
