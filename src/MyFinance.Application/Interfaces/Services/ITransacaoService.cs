using MyFinance.Application.DTOs;
using MyFinance.Shared.Results;

namespace MyFinance.Application.Interfaces.Services;

public interface ITransacaoService
{
    Task<Result<Guid>> CreateTransacaoAsync(CriarTransacaoRequest request, CancellationToken cancellationToken = default);
    Task<Result<Guid>> TransferirAsync(CriarTransferenciaRequest request, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<TransacaoDto>>> GetTransacoesByUserIdAsync(Guid usuarioId, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlySet<TransacaoDto>>> GetTransacaoByIdAsync(Guid transacaoId, CancellationToken cancellationToken = default);
    Task<Result> DeleteTransacaoAsync(Guid transacaoId, CancellationToken cancellationToken = default);
    Task<Result> UpdateTransacaoAsync(TransacaoDto transacao, CancellationToken cancellationToken = default);
}
