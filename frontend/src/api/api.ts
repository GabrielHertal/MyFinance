import axios from "axios";
const UrlAPI = import.meta.env.URL_API;
export const api = axios.create({
    baseURL: UrlAPI,
});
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
    (error: unknown) => {
        if (axios.isAxiosError(error)) {
            const status = error.response?.status;
            const message = error.response?.data?.message ?? error.message;
            if (status === 401) {
                console.error("Não autenticado ou sessão expirada.");
            } else if (status === 403) {
                console.error("Acesso negado.");
            } else if (status === 404) {
                console.error("Recurso não encontrado.");
            } else if (status && status >= 500) {
                console.error("Erro no servidor:", message);
            } else if (message.includes("Network Error")) {
                console.error("Não foi possível conectar à API:", message);
            } else if(!error.response) {
                console.error("Erro inesperado:", message);
            } else {
                console.error("Erro na requisição:", message);
            }
        } else {
            console.error("Erro inesperado:", error);
        }
        return Promise.reject(error);
    }
);
export default api;