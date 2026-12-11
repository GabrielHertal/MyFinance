import { BaseService } from "../../../api/BaseService";
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, RegisterResponseError } from "../types/AuthTypes"
import axios from "axios"

class AuthService extends BaseService {
  async registerUser(
    credentials: RegisterRequest
  ): Promise<RegisterResponse> {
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
          const message = error.response?.data.message;
          throw new Error(message);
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
      console.error("Erro ao fazer login:", error);
      throw error;
    }
  }
}

export const _authService = new AuthService();