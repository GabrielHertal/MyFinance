import TokenApi from "../../../api/TokenApi";
import type { RefreshTokenRequest } from "../types/TokenTypes";

class TokenService {
  async Refreshtoken(params: RefreshTokenRequest) {
    try {
      const response = await TokenApi.post(
        "auth/refresh",
        params
      );
      return response.data;
    }
    catch(error: unknown) {
      console.error("Erro ao atualizar Token: ", error);
      throw error;
    }
  }
  
  async Revoke(userId: string) {
    try {
      const token = localStorage.getItem("AuthToken");
      await TokenApi.post(
        `auth/${userId}/revoke`,
        undefined,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
    }
    catch(error: unknown) {
      console.error("Erro ao revogar Tokens: ", error);
      throw error;
    }
  }
}

export const _tokenService = new TokenService();