using MyFinance.Application.DTOs;
using MyFinance.Domain.Entities;

namespace MyFinance.Application.Interfaces.Repositories
{
    public interface IContaRepository : IRepository<Conta>
    {
        Task CreateContaAsync(Conta conta);
        Task<IEnumerable<Conta>> GetAllContasAsync();
        Task<Conta> GetContaByIdAsync(Guid contaId);
        Task<IReadOnlyList<ContaDto>> GetContasByUserAsync(Guid id, CancellationToken cancellationToken = default);
        Task ActivateContaAsync(Guid Id);
        Task UpdateContaAsync(Conta conta);
        Task DeleteContaAsync(Guid contaId);
    }
}