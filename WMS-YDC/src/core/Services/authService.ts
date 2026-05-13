import { apiClient, ApiResponse } from "./apiClient";
import { useAuthStore, User } from "./../stores/authStore";

/**
 * تعريف هيكلية البيانات المرسلة (Payload)
 */
export interface LoginCredentials {
  username: string;
  password?: string;
  rememberMe: boolean;
}

/**
 * تعريف هيكلية الرد القادم من الـ API (تطابق الـ JSON تماماً)
 */
export interface LoginResponse {
  user: {
    userID: number;
    personID: number;
    username: string;
    role: string;
    isActive: boolean;
  };
  accessToken: string;
  firstName: string;
}

export const authActions = {
  /**
   * عملية تسجيل الدخول
   */
  login: async (credentials: LoginCredentials): Promise<ApiResponse<LoginResponse>> => {
    // 1. إرسال طلب POST للباك إند
    const response = await apiClient.post<LoginResponse>("/Auth/login", credentials);

    // 2. إذا نجح الطلب، نقوم بتحديث الـ Zustand Store
    if (response.success && response.data) {
      const { user, accessToken, firstName } = response.data;

      // بناء كائن المستخدم المدمج (Flattened User Object)
      const userData: User = {
        id: user.userID,
        username: user.username,
        role: user.role,
        accessToken: accessToken,
        firstName: firstName,
      };

      // تخزين البيانات وتفعيل الحالة
      useAuthStore.getState().login(userData, credentials.rememberMe);
    }

    return response;
  },

  /**
   * عملية تسجيل الخروج
   */
  logout: async (username: string): Promise<void> => {
    try {
      // إرسال طلب للباك إند لمسح الـ Refresh Token من الكوكيز
      await apiClient.post("/Auth/logout", { username });
    } catch (error) {
      console.error("Logout API failed, but clearing local state anyway", error);
    } finally {
      // مسح البيانات من الـ Store والـ LocalStorage
      useAuthStore.getState().logout();
    }
  },

  /**
   * دالة مساعدة للتحقق السريع من حالة المصادقة
   */
  isAuthenticated: (): boolean => {
    return useAuthStore.getState().isAuthenticated;
  }
};