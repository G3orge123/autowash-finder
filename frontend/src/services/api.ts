import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { ApiResponse, ApiError } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Token storage keys
const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

class ApiClient {
  private api: AxiosInstance;
  private refreshing = false;
  private refreshQueue: Array<() => void> = [];

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor: Attach JWT token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: Handle 401 and refresh token
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ApiResponse<any>>) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (!this.refreshing) {
            this.refreshing = true;

            try {
              const newAccessToken = await this.refreshAccessToken();
              this.setAccessToken(newAccessToken);

              // Retry all queued requests
              this.refreshQueue.forEach((cb) => cb());
              this.refreshQueue = [];

              // Retry original request with new token
              return this.api(originalRequest);
            } catch (refreshError) {
              this.logout();
              return Promise.reject(refreshError);
            } finally {
              this.refreshing = false;
            }
          } else {
            // If already refreshing, queue the request
            return new Promise((resolve) => {
              this.refreshQueue.push(() => {
                resolve(this.api(originalRequest));
              });
            });
          }
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  private async refreshAccessToken(): Promise<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await axios.post<ApiResponse<{ accessToken: string }>>(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (response.data.data?.accessToken) {
        return response.data.data.accessToken;
      }
      throw new Error('No access token in refresh response');
    } catch (error) {
      this.logout();
      throw error;
    }
  }

  private handleError(error: AxiosError<ApiResponse<any>>): ApiError {
    if (error.response?.data?.error) {
      return error.response.data.error;
    }

    if (typeof error.response?.data === 'string') {
      return {
        code: error.code || 'REQUEST_ERROR',
        message: error.response.data,
        statusCode: error.response.status,
      };
    }

    return {
      code: error.code || 'UNKNOWN_ERROR',
      message: error.message || 'An unexpected error occurred',
      statusCode: error.response?.status,
    };
  }

  // Public methods for token management
  setAccessToken(token: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  setRefreshToken(token: string): void {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  // Generic request method
  async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.api.request<ApiResponse<T>>(config);
      const responseBody = response.data;

      if (
        responseBody &&
        typeof responseBody === 'object' &&
        'data' in responseBody
      ) {
        return responseBody.data as T;
      }

      return responseBody as T;
    } catch (error) {
      throw this.handleError(error as AxiosError<ApiResponse<any>>);
    }
  }

  // Convenience methods
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'GET', url });
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'POST', url, data });
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PUT', url, data });
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PATCH', url, data });
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'DELETE', url });
  }
}

export const apiClient = new ApiClient();
export default apiClient;
