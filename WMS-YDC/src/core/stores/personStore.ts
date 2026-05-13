// src/core/stores/personStore.ts
import { create } from "zustand";
import { Person } from "../types/person";
import { personActions } from "../Services/personService"; // تأكد من استيراد الأكشنز

interface PersonState {
  people: Person[];
  isLoading: boolean;
  // أضفنا تعريف الدالة هنا
  fetchPersons: () => Promise<void>; 
  setPeople: (people: Person[]) => void;
  addPerson: (person: Person) => void;
  updatePerson: (person: Person) => void;
  removePerson: (id: number) => void;
  setLoading: (status: boolean) => void;
}

export const usePersonStore = create<PersonState>((set) => ({
  people: [],
  isLoading: false,

  // تنفيذ دالة جلب البيانات من السيرفر
  fetchPersons: async () => {
    set({ isLoading: true });
    try {
      const response = await personActions.getAll(); // نفترض وجود getAll في personActions
      if (response.success && response.data) {
        set({ people: response.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Error fetching people:", error);
      set({ isLoading: false });
    }
  },

  setPeople: (people) => set({ people, isLoading: false }),

  addPerson: (person) =>
    set((state) => ({ people: [person, ...state.people] })),

  updatePerson: (updatedPerson) =>
    set((state) => ({
      people: state.people.map((p) =>
        p.personID === updatedPerson.personID ? updatedPerson : p,
      ),
    })),

  removePerson: (id) =>
    set((state) => ({
      people: state.people.filter((p) => p.personID !== id),
    })),

  setLoading: (status) => set({ isLoading: status }),
}));