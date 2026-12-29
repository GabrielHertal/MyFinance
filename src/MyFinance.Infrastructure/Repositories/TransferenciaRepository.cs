using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Domain.Entities;
using MyFinance.Infrastructure.Persistence.Context;

namespace MyFinance.Infrastructure.Repositories
{
    public sealed class TransferenciaRepository: Repository<Transferencia>, ITransferenciaRepository
    {
        public TransferenciaRepository(MyFinanceDbContext context)
            : base(context)
        {
        }
        public async Task CreateTransferenciaAsync(Transferencia transferencia)
        {
            ArgumentNullException.ThrowIfNull(transferencia);

            await _dbContext
                .Set<Transferencia>()
                .AddAsync(transferencia);
        }
    }
}