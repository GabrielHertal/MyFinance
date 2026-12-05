import type { HomeRequest, HomeResponse } from "../types/HomeTypes"
import api from "../../../api/api"

export async function GetUserName(params: HomeRequest): Promise<HomeResponse> {
  const response = await api.get(`auth/${params.userId}/nome`,{
    headers: {
      Authorization: `Bearer ${params.token}`
    }
  })
  if (response.status !== 200) {
    throw new Error(`Erro ao buscar nome do usuário: ${response}`);
  }
  return response.data
}