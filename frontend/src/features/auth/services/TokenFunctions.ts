import axios from "axios";
import type { RefreshResponse } from "../types/TokenTypes";

const UrlAPI = import.meta.env.URL_API; 
const refreshUrl = `${UrlAPI}/auth/refresh`;
let refreshPromise: Promise<string> | null = null;

export function clearAuthSession(){
    localStorage.removeItem("AuthToken");
    localStorage.removeItem("UserId");
}

export async function refreshAccessToken(): Promise<string> {
    const userId = localStorage.getItem("UserId");

    if (!userId) {
        throw new Error("Usuário da sessão não encontrado.");
    }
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