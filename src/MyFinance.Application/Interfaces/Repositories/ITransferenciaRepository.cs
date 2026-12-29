using MyFinance.Domain.Entities;

namespace MyFinance.Application.Interfaces.Repositories;

public interface ITransferenciaRepository : IRepository<Transferencia>
{
    Task CreateTransferenciaAsync(Transferencia transferencia);
}
