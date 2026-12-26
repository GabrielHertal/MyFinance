using MyFinance.Domain.Enums;

namespace MyFinance.Application.DTOs
{
    public sealed record CriarCategoriaRequest(string nome
                                              ,string descricao
                                              ,Guid UsuarioId
                                              ,TipoCategoria tipo
                                              ,bool Ativo);
}