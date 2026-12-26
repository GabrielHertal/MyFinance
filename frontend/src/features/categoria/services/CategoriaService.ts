import { BaseService } from "../../../api/BaseService";
import type { CategoriaRequest, CategoriaResponse, CategoriaUpdateRequest } from "../types/CategoriaType";

class CategoriaService extends BaseService{
    async GetCategoriasByUser(userId:string){
        try{
            const response = await this.get<CategoriaResponse[]>(
                "/categoria/GetByUser",
                { userId });
            return response.data;
        }
        catch(error){
            console.error(error);
            throw error;
        }
    }
    async DeleteCategoria(categoriaId:string){
        try{
            await this.delete<null[]>(
                "/categoria/delete",
                { categoriaId });
        }
        catch(error){
            console.error(error);
            throw error;
        }
    }
    async CreateCategoria(params: CategoriaRequest): Promise<{ CategoriaId: string}>{
        try{
            const response = await this.post<{ CategoriaId: string}, CategoriaRequest>(
                "/categoria/create",
                params);
            return response.data;
        }
        catch(error){
            console.error(error)
            throw error
        }
    }
    async UpdateCategoria(params: CategoriaUpdateRequest){
        try{
            await this.put<null[]>(
                "/categoria/update",
                params);
        }
        catch(error){
            console.error(error)
            throw error
        }
    }
    async ActivateCategoria(categoriaId:string){
        try{
            await this.put<null[]>(
                "/categoria/activate",
                undefined,
                { categoriaId });
        }
        catch(error){
            console.error(error)
            throw error;
        }
    }
}

export const _categoriaservice = new CategoriaService();