export interface BankAccount {
    Id: string
    Nome: string
    Saldo: number
    UsuarioId: string
    Tipo: number
    ativo: boolean
}

export interface BankAccountRequest{
    nome: string
    saldoInicial: number
    UsuarioId: string
    Tipo: number
    ativo: boolean
}