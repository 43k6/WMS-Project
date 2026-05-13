import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
  AxiosError,
} from "axios";
import { useAuthStore } from "../stores/authStore";

// --- الواجهات الأساسية (Interfaces) ---
export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
  error: string | null;
}

export interface ApiError {
  code: string;
  message: string;
}

interface FailedRequestQueueItem {
  resolve: (token: string | null) => void;
  reject: (error: Error) => void;
}

interface CustomRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const isDebugging = false; 
const BASE_URL = isDebugging
  ? "https://localhost:7291/api"
  : "http://wms-api.runasp.net/api";

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: FailedRequestQueueItem[] = [];

  constructor(baseURL: string = BASE_URL) {
    this.client = axios.create({
      baseURL,
      headers: { "Content-Type": "application/json" },
      withCredentials: true,
    });

    this.initializeInterceptors();
  }

  private processQueue(error: Error | null, token: string | null = null): void {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private initializeInterceptors(): void {
    this.client.interceptors.request.use(
      (config) => {
        const token = useAuthStore.getState().user?.accessToken;
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError<ApiError>) => {
        const originalRequest = error.config as CustomRequestConfig;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise<string | null>((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                if (originalRequest.headers && token) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return this.client(originalRequest);
              })
              .catch((err: Error) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const currentUser = useAuthStore.getState().user;
            
            const refreshRes = await axios.post<ApiResponse<{ accessToken: string }>>(
              `${BASE_URL}/Auth/refresh`, 
              { username: currentUser?.username },
              { withCredentials: true }
            );

            const newToken = refreshRes.data.data.accessToken;
            useAuthStore.getState().updateToken(newToken);

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }

            this.processQueue(null, newToken);
            this.isRefreshing = false;
            return this.client(originalRequest);
          } catch (refreshError: unknown) {
            const errorInstance = refreshError instanceof Error 
              ? refreshError 
              : new Error("Refresh failed");
            
            this.processQueue(errorInstance, null);
            this.isRefreshing = false;
            this.handleLogout();
            return Promise.reject(errorInstance);
          }
        }
        return Promise.reject(error);
      },
    );
  }

  private handleLogout(): void {
    useAuthStore.getState().logout();
    window.location.href = "/login";
  }

  public async get<T>(url: string, params: Record<string, unknown> = {}): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, { params });
    return response.data;
  }

  public async post<T>(url: string, data: unknown): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data);
    return response.data;
  }

  public async put<T>(url: string, data: unknown): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data);
    return response.data;
  }

  public async delete<T>(url: string, params: Record<string, unknown> = {}): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, { params });
    return response.data;
  }
}

export const apiClient = new ApiClient();