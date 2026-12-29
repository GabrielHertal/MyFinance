export interface TransactionResponse {
  id: string
  contaId:string
  categoriaId:string | null
  descricao: string
  valor:number
  Tipo:number
  DataTransacao:Date
  DataPagamento:Date | null
  Status: number
  Total_parcelas: number
  Numero_parcela: number
  transferenciaId: string |null
  parcelamentoId:string | null
}