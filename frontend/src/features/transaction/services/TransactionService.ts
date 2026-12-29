import { BaseService } from "../../../api/BaseService";
import type { TransactionResponse } from "../types/TransactionTypes";

class TransactionService extends BaseService{
    async GetTransactionsByUser(userId: string){
        try{
            const response = await this.get<TransactionResponse[]>(
                "transacao/GetByUser",
                { userId });
            return response.data;
        }
        catch(error){
            console.error(error);
            throw error;
        }
    }
}
export const _transactionservice = new TransactionService();