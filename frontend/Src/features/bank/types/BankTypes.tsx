export interface BankAccountRequest{
    nome: string
    saldoInicial: number
    UsuarioId: string
    Pix: string
    Tipo: number
    ativo: boolean
}

export interface BankAccountResponse{
    id: string,
    nome: string,
    saldo: number,
    usuarioId: string,
    pix: string,
    tipo: TipoConta,
    ativo: boolean,
    saldoatual?: number | null
}

export interface BankAccountUpdateRequest{
    id: string,
    Nome: string,
    saldo: number,
    usuarioId: string,
    Pix: string,
    tipo: TipoConta,
    ativo: boolean,
}

export const TipoConta = {
    ContaCorrente: 1,
    Poupanca: 2,
    Dinheiro: 3,
    Investimentos: 4
} as const;

export type TipoConta = typeof TipoConta[keyof typeof TipoConta];

export const TipoContaDescricao: Record<TipoConta, string> = {
    [TipoConta.ContaCorrente]: "Conta Corrente",
    [TipoConta.Poupanca]: "Poupança",
    [TipoConta.Dinheiro]: "Dinheiro",
    [TipoConta.Investimentos]: "Investimentos"
};