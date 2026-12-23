import { _tokenService } from "./TokenService";

export function clearAuthSession(){
    localStorage.removeItem("AuthToken");
    localStorage.removeItem("UserId");
    localStorage.removeItem("RefreshToken");
}

export async function refreshAccessToken()  {
    const userId = localStorage.getItem("UserId");
    const refreshToken = localStorage.getItem("RefreshToken");
    
    if (!userId) {
        throw new Error("Usuário da sessão não encontrado.");
    }
    if (!refreshToken) {
        throw new Error("Refresh Token não encontrado!");
    }
    
    const response = await _tokenService.Refreshtoken({userId: userId, RefreshToken:refreshToken});
    localStorage.setItem("AuthToken", response.token.accessToken)
    localStorage.setItem("RefreshToken", response.token.refreshToken)
    return response.token.accessToken;

}