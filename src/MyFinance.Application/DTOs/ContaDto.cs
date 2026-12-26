using MyFinance.Domain.Enums;

namespace MyFinance.Application.DTOs
{
    public sealed record ContaDto(Guid Id
                                 ,string nome
                                 ,decimal Saldo
                                 ,Guid UsuarioId
                                 ,TipoConta Tipo
                                 ,string pix
                                 ,bool Ativo)
    {
        public decimal? SaldoAtual { get; init; }
    }
}