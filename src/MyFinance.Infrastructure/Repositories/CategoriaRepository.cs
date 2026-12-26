using Microsoft.EntityFrameworkCore;
using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Domain.Entities;
using MyFinance.Infrastructure.Persistence.Context;

namespace MyFinance.Infrastructure.Repositories
{
    public class CategoriaRepository : Repository<Categoria>, ICategoriaRepository
    {
        public CategoriaRepository(MyFinanceDbContext context) : base(context)
        {
        }
        public async Task<IEnumerable<Categoria>> GetAllCategoriasAsync()
        {
            return await GetAllAsync();
        }
        public async Task<Categoria> GetCategoriaByIdAsync(Guid id)
        {
            var categoria = await GetByIdAsync(id); 
            ArgumentNullException.ThrowIfNull(categoria, nameof(categoria));
            return categoria;
        }
        public async Task CreateCategoriaAsync(Categoria categoria)
        {
            await CreateAsync(categoria);
        }
        public async Task DeleteCategoriaAsync(Guid id)
        {
            var categoria = await GetByIdAsync(id);
            if(categoria != null)
            {
                categoria.Desativar();
                await UpdateAsync(categoria);
            }
        }
        public async Task ActivateCategoriaAsync(Guid id)
        {
            var categoria = await GetByIdAsync(id);
            if (categoria != null)
            {
                categoria.Ativar();
                await UpdateAsync(categoria);
            }
        }
        public async Task UpdateCategoriaAsync(Categoria categoria)
        {
            await UpdateAsync(categoria);
        }
        public async Task<IReadOnlyList<CategoriaDto?>> GetCategoriasByUserAsync(Guid userId, CancellationToken cancellationToken = default)
        {
            return await _dbContext.Categoria
                        .AsNoTracking()
                        .Where(c => c.UsuarioId == userId)
                        .Select(c => new CategoriaDto(
                            c.Id,
                            c.Nome,
                            c.Descricao,
                            c.UsuarioId,
                            c.TipoCategoria,
                            c.Ativo,
                            _dbContext.Transacao.Count(t =>
                                t.CategoriaId == c.Id &&
                                t.UsuarioId == userId)
                        ))
                        .ToListAsync(cancellationToken);
        }
    }
}