import api from "../../../api/api";
import type { RefreshTokenRequest } from "../../auth/types/AuthTypes";

export async function Refreshtoken(params: RefreshTokenRequest) {
    const response = await api.post(`auth/refresh`,{
      UserId: params.userId,
    })
    return response.data
  }
  
  export async function Revoke() {
    await api.post(`auth/revoke`);
  }