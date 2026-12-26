using Microsoft.EntityFrameworkCore;
using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Domain.Entities;
using MyFinance.Domain.Enums;
using MyFinance.Infrastructure.Persistence.Context;

namespace MyFinance.Infrastructure.Repositories
{
    public class ContaRepository : Repository<Conta>, IContaRepository
    {
        public ContaRepository(MyFinanceDbContext context) : base(context)
        {
        }
        public async Task<IEnumerable<Conta>> GetAllContasAsync()
        {
            return await GetAllAsync();
        }
        public async Task<Conta> GetContaByIdAsync(Guid id)
        {
            var conta = await GetByIdAsync(id);
            if (conta == null)
                throw new KeyNotFoundException($"Conta com id {id} não encontrada.");
            return conta;
        }
        public async Task CreateContaAsync(Conta conta)
        {
            await CreateAsync(conta);
        }
        public async Task DeleteContaAsync(Guid id)
        {
            var conta = await GetByIdAsync(id);
            if (conta != null)
            {
                conta.Desativar();
                await UpdateAsync(conta);
            }
        }
        public async Task ActivateContaAsync(Guid id)
        {
            var conta = await GetByIdAsync(id);
            if(conta != null)
            {
                conta.Ativar();
                await UpdateAsync(conta);
            }
        }
        public async Task UpdateContaAsync(Conta conta)
        {
            await UpdateAsync(conta);
        }
        public async Task<IReadOnlyList<ContaDto>> GetContasByUserAsync(Guid userId,CancellationToken cancellationToken)
        {
            return await _dbContext.Conta
                .AsNoTracking()
                .Where(c => c.UsuarioId == userId)
                .Select(c => new ContaDto(
                    c.Id,
                    c.Nome,
                    c.Saldo,
                    c.UsuarioId,
                    c.Tipo,
                    c.Pix!,
                    c.Ativo)
                {
                    SaldoAtual = c.Saldo + (
                        _dbContext.Transacao
                            .Where(t =>
                                t.ContaId == c.Id &&
                                t.UsuarioId == userId &&
                                t.Status == StatusTransacao.Pago)
                            .Sum(t =>
                                t.Tipo == TipoTransacao.Deposito
                                    ? (decimal?)t.Valor
                                : t.Tipo == TipoTransacao.Saque ||
                                  t.Tipo == TipoTransacao.Investimento
                                    ? -t.Valor
                                    : 0m
                            ) ?? 0m
                    )
                })
                .ToListAsync(cancellationToken);
        }
    }
}