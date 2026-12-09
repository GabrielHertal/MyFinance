import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";

const UrlAPI = import.meta.env.URL_API;
const refreshUrl = `${UrlAPI}/auth/refresh`; 
export const api = axios.create({
    baseURL: UrlAPI,
    withCredentials: true,
});

type RefreshResponse = {
    token: {
        accessToken: string;
        accessTokenExpiresAtUtc: string;
    };
};
type RetryableRequestConfig = InternalAxiosRequestConfig &{
    _retry?:boolean;
}

export function clearAuthSession(){
    localStorage.removeItem("AuthToken");
    localStorage.removeItem("UserId");
}

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
    const userId = localStorage.getItem("UserId");

    // if (!userId) {
    //     throw new Error("Usuário da sessão não encontrado.");
    // }

    if (!refreshPromise) {
        refreshPromise = axios
            .post<RefreshResponse>(
                refreshUrl,
                { userId },
                { withCredentials: true }
            )
            .then(({ data }) => {
                const accessToken = data.token?.accessToken;

                if (!accessToken) {
                    throw new Error("Resposta inválida ao renovar a sessão.");
                }

                localStorage.setItem("AuthToken", accessToken);
                return accessToken;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
}

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('AuthToken');
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
        config.headers["Content-Type"] = "application/json";
    }
    return config 
});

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
            const accessToken = await refreshAccessToken();
            request.headers.Authorization = `Bearer ${accessToken}`;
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
export default api;