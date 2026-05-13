import { create } from "zustand";
import { UserSlimDto } from "../types/Users";


interface UserState {
  users: UserSlimDto[];
  isLoading: boolean;
  
  // Actions
  setUsers: (users: UserSlimDto[]) => void;
  setLoading: (status: boolean) => void;
  
  // وظائف التحديث المحلي (Optimistic Updates)
  addUser: (user: UserSlimDto) => void;
  updateUser: (user: UserSlimDto) => void;
  removeUser: (userId: number) => void;
}

export const useUserStore = create<UserState>((set) => ({
  users: [],
  isLoading: false,

  // تعيين القائمة كاملة (بعد جلبها من السيرفر)
  setUsers: (users) => set({ users }),

  // تغيير حالة التحميل
  setLoading: (status) => set({ isLoading: status }),

  // إضافة مستخدم جديد للقائمة محلياً
  addUser: (user) => 
    set((state) => ({ 
      users: [user, ...state.users] 
    })),

  // تحديث بيانات مستخدم محلياً
  updateUser: (updatedUser) =>
    set((state) => ({
      users: state.users.map((u) =>
        u.userID === updatedUser.userID ? updatedUser : u
      ),
    })),

  // حذف مستخدم من القائمة محلياً
  removeUser: (userId) =>
    set((state) => ({
      users: state.users.filter((u) => u.userID !== userId),
    })),
}));