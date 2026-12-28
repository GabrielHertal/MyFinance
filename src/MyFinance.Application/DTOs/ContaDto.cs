using MyFinance.Domain.Enums;

namespace MyFinance.Application.DTOs
{
    public sealed record ContaDto(Guid Id
                                 ,string nome
                                 ,decimal Saldo
                                 ,Guid UsuarioId
                                 ,TipoConta Tipo
                                 ,string pix
                                 ,bool Ativo
                                 ,string observacao)
    {
        public decimal? SaldoAtual { get; init; }
    }
}