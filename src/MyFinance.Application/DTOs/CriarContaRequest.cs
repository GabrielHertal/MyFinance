using MyFinance.Domain.Enums;

namespace MyFinance.Application.DTOs
{
    public sealed record CriarContaRequest(string nome
                                          ,decimal saldoInicial 
                                          ,Guid UsuarioId
                                          ,string pix
                                          ,TipoConta tipo
                                          ,bool ativo
                                          ,string observacao);
}