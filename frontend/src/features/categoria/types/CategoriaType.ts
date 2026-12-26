export interface CategoriaResponse {
    id: string
    nome: string
    descricao: string
    tipo: TipoCategoria
    ativo: boolean,
    quantidadeTransacoes:number
};

export interface CategoriaRequest{
    nome: string
    descricao: string
    tipo: TipoCategoria
    ativo:  boolean
    usuarioId: string
}

export interface CategoriaUpdateRequest{
    id:string
    nome: string
    descricao: string
    tipo: TipoCategoria
    ativo:  boolean
    usuarioId: string
}
export const TipoCategoria = {
    Despesas: 1,
    Receitas: 2
} as const;

export type TipoCategoria = typeof TipoCategoria[keyof typeof TipoCategoria];

export const TipoCategoriaDescricao: Record<TipoCategoria, string> = {
    [TipoCategoria.Despesas]: "Despesas",
    [TipoCategoria.Receitas]: "Receitas",
};