import axios, {type AxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse} from "axios";
import type { RetryableRequestConfig } from "../features/token/types/TokenTypes";
import { clearAuthSession,refreshAccessToken, } from "../features/token/service/TokenFunctions";
  
class ApiClient {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.URL_API,
      withCredentials: true,
    });

    this.configureInterceptors();
  }

  private configureInterceptors() {
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem("AuthToken");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        config.headers["Content-Type"] = "application/json";
      }

      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const request = error.config as RetryableRequestConfig | undefined;

        const isAuthRequest =
          request?.url?.includes("/auth/login") ||
          request?.url?.includes("/auth/register") ||
          request?.url?.includes("/auth/refresh");

        if (
          error.response?.status !== 401 ||
          !request ||
          request._retry ||
          isAuthRequest
        ) {
          return Promise.reject(error);
        }

        request._retry = true;

        try {
          if(!isAuthRequest){
            const accessToken = await refreshAccessToken();
            request.headers.Authorization = `Bearer ${accessToken}`;
          }
          return this.client(request);
        } catch (refreshError) {
          clearAuthSession();

          if (
            window.location.pathname !== "/auth" &&
            window.location.pathname !== "/register"
          ) {
            window.location.assign("/auth");
          }

          return Promise.reject(refreshError);
        }
      }
    );
  }

  get<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.client.get<T>(url, config);
  }

  post<TResponse, TBody = unknown>(
    url: string,
    data: TBody,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<TResponse>> {
    return this.client.post<TResponse>(url, data, config);
  }

  put<TResponse, TBody = unknown>(
    url: string,
    data: TBody,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<TResponse>> {
    return this.client.put<TResponse>(url, data, config);
  }

  delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.client.delete<T>(url, config);
  }
}

const api = new ApiClient();
export default api;