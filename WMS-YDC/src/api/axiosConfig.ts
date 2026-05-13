import { useAuthStore } from "@/core/stores/authStore";
import axios from "axios";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // رابط السيرفر الخاص بك
});

// Interceptor للطلبات الصادرة (إضافة التوكن)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor للاستجابات الواردة (كشف السيرفر الطافي والتوكن المنتهي)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const logout = useAuthStore.getState().logout;

    // حالة 1: السيرفر طافي (Network Error)
    if (!error.response) {
      console.error("السيرفر غير متاح حالياً");
      logout();
      window.location.href = "/login";
      return Promise.reject(error);
    }

    // حالة 2: التوكن انتهى أو غير صالح (401)
    if (error.response.status === 401) {
      logout();
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default api;
