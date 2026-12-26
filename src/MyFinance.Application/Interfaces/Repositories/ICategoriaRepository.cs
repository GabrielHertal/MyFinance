using MyFinance.Application.DTOs;
using MyFinance.Domain.Entities;

namespace MyFinance.Application.Interfaces.Repositories
{
    public interface ICategoriaRepository : IRepository<Categoria>
    {
        Task CreateCategoriaAsync(Categoria categoria);
        Task<IEnumerable<Categoria>> GetAllCategoriasAsync();
        Task<Categoria> GetCategoriaByIdAsync(Guid id);
        Task<IReadOnlyList<CategoriaDto?>> GetCategoriasByUserAsync(Guid id, CancellationToken cancellationToken);
        Task UpdateCategoriaAsync(Categoria categoria);
        Task DeleteCategoriaAsync(Guid id);
        Task ActivateCategoriaAsync(Guid id);
    }
}