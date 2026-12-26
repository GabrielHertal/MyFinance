import type { BankAccountRequest, BankAccountResponse, BankAccountUpdateRequest } from "../types/BankTypes";
import { BaseService } from "../../../api/BaseService";

class BankService extends BaseService{
    async GetContasByUser(userId: string){
        try{
            const response = await this.get<BankAccountResponse[]>(
            "/conta/GetByUser",
            { userId });
            return response.data;
        }
        catch(error){
            console.error(error);
            throw error;
        }
    }
    async CreateConta(params: BankAccountRequest): Promise<{ ContaId: string }> {
        try{
            const response = await this.post<{ ContaId: string }, BankAccountRequest>(
                "/conta/create",
                params
            );
            return response.data;
        }
        catch(error){
            console.log(error);
            throw error;
        }
    }
    async DeleteConta(contaId:string){
        try{
            await this.delete<null[]>(
                "/conta/delete",
                { contaId });
        }
        catch(error){
            console.error(error)
            alert("Ocorreu um erro ao deletar a conta, verifique o Console!")
            throw error
        }
    }
    async ActivateConta(contaId:string){
        try{
            await this.put<null[]>(
                "/conta/activate",
                undefined,
                { contaId});
        }
        catch(error){
            console.error(error)
            throw error
        }
    }
    async UpdateConta(request:BankAccountUpdateRequest){
        try{
            await this.put<null[]>(
                "/conta/update",
                request);
        }
        catch(error){
            console.error(error)
            throw error
        }
    }
}
export const _bankservice = new BankService();