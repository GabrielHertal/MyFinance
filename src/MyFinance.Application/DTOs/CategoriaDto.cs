using MyFinance.Domain.Enums;

namespace MyFinance.Application.DTOs
{
    public sealed record CategoriaDto(Guid Id
                                     ,string nome
                                     ,string descricao
                                     ,Guid UsuarioId
                                     ,TipoCategoria tipo
                                     ,bool Ativo
                                     ,int QuantidadeTransacoes = 0);
}