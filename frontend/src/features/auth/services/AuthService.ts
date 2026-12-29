import { BaseService } from "../../../api/BaseService";
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, RegisterResponseError } from "../types/AuthTypes"
import axios from "axios"

class AuthService extends BaseService {
  async registerUser(credentials: RegisterRequest): Promise<RegisterResponse> {
    try {
      const response = await this.post<RegisterResponse, RegisterRequest>(
        "auth/register",
        credentials
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError<RegisterResponseError>(error)) {
        const status = error.response?.status;
        if (status === 400 || status === 409) {
          throw new Error(error.response?.data?.message ?? "Não foi possível cadastrar o usuário!",
            { cause: error }
          );
        }
      }
      throw error;
    }
  }
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await this.post<LoginResponse, LoginRequest>(
        "auth/login",
        credentials
      );
      return response.data;
    } catch (error: unknown) {
      console.error("Erro ao fazer login:", {Motivo: error} );
      throw error;

    }
  }
}
export const _authService = new AuthService();