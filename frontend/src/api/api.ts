import axios from "axios";
import type { AxiosError } from "axios";
import type { RetryableRequestConfig } from "../features/auth/types/TokenTypes";
import { clearAuthSession, refreshAccessToken } from "../features/auth/services/TokenFunctions"

const UrlAPI = import.meta.env.URL_API; 
export const api = axios.create({
    baseURL: UrlAPI,
    withCredentials: true,
});
//#region Configuração de requisição, adiciona Bearer Token e define que o Content Type é Json
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('AuthToken');
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
        config.headers["Content-Type"] = "application/json";
    }
    return config 
});
//#endregion

//#region Configuração de response da, contém a lógica de chamada do Refresh Token para o BackEnd
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const request = error.config as RetryableRequestConfig | undefined;
        const isAuthRequest =
            request?.url?.includes("/auth/auth") ||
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
            if(isAuthRequest){
                const accessToken = await refreshAccessToken();
                request.headers.Authorization = `Bearer ${accessToken}`;
            }
            return api(request);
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
//#endregion
export default api;