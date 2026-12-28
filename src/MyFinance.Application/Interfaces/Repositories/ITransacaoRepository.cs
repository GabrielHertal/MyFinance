using MyFinance.Application.DTOs;
using MyFinance.Domain.Entities;

namespace MyFinance.Application.Interfaces.Repositories
{
    public interface ITransacaoRepository : IRepository<Transacao>
    {
        Task CreateTransacaoAsync(Transacao transacao);
        Task<Transacao> GetTransacaoByIdAsync(Guid transacaoId);
        Task<IReadOnlyList<TransacaoDto>> GetTransacoesByUserAsync(Guid UserId, CancellationToken cancellationToken = default);
        Task DeleteTransacaoAsync(Guid transacaoId);
        Task UpdateTransacaoAsync(Transacao transacao);
    }
}