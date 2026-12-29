using MyFinance.Domain.Enums;

namespace MyFinance.Application.DTOs;

public sealed record CriarTransferenciaRequest(
    Guid ContaOrigemId,
    Guid ContaDestinoId,
    Guid CategoriaId,
    Guid UsuarioId,
    string Descricao,
    decimal Valor,
    DateTime DataTransferencia,
    StatusTransacao Status = StatusTransacao.Pendente);
