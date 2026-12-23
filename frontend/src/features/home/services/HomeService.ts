import type { HomeRequest, HomeResponse } from "../types/HomeTypes"
import { BaseService } from "../../../api/BaseService";

class HomeService extends BaseService{
  async GetUserName(params: HomeRequest){
    return this.get<HomeResponse>(`/auth/${params.userId}/nome`)
  }
}

export const _homeservice = new HomeService();