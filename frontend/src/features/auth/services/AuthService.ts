import type { LoginRequest, LoginResponse, RefreshTokenRequest, RegisterRequest, RegisterResponse, RegisterResponseError } from "../types/AuthTypes"
import axios from "axios"
import api from "../../../api/api"

export async function Register_User(credentials:RegisterRequest) : Promise<RegisterResponse> {
  try {
    const response = await api.post(`auth/register`, {
      Nome: credentials.Nome,
      Email: credentials.Email,
      Password: credentials.Password
    })
    return response.data
  } catch (error: unknown) {
    if (axios.isAxiosError<RegisterResponseError>(error)) {
      const status = error.response?.status
      if (status === 400 || status === 409) {
        const { message } = error.response!.data
        throw { message }
      }
    }
    throw error
  }
}

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  try {
    const response = await api.post(`auth/login`, {
      Email: credentials.Email,
      Password: credentials.Password,
    })
    return response.data
  } catch (error) {
    console.error("Erro ao fazer login:", error)
    throw error
  }
}

export async function Refreshtoken(params: RefreshTokenRequest) {
  const response = await api.post(`auth/refresh`,{
    UserId: params.userId,
    RefreshToken: params.refreshToken
  })
  return response.data
}

export async function Revoke(UserId:string) {
  const response = await api.post(`auth/revoke/${UserId}`)
  return response.data
}