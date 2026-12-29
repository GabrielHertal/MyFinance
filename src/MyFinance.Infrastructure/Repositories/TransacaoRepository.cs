using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Domain.Entities;
using MyFinance.Infrastructure.Persistence.Context;

namespace MyFinance.Infrastructure.Repositories
{
    public class TransacaoRepository : Repository<Transacao>, ITransacaoRepository
    {
        public TransacaoRepository(MyFinanceDbContext context) : base(context)
        {
        }
        public async Task<Transacao> GetTransacaoByIdAsync(Guid id)
        {
            var transacao = await GetByIdAsync(id);
            if (transacao is null) throw new KeyNotFoundException($"Transacao com id {id} não encontrada");
            return transacao;
        }
        public async Task CreateTransacaoAsync(Transacao transacao)
        {
            await CreateAsync(transacao);
        }
        public async Task<IReadOnlyList<TransacaoDto>> GetTransacoesByUserAsync(Guid id, CancellationToken cancellationToken)
        {
            var transacoes = await GetByUsuarioIdAsync(id);

            return transacoes.Select(transacao => new TransacaoDto(transacao.Id,
                                                                   transacao.ContaId,
                                                                   transacao.CategoriaId,
                                                                   transacao.Descricao,
                                                                   transacao.Valor,
                                                                   transacao.Tipo,
                                                                   transacao.DataTransacao,
                                                                   transacao.DataPagamento,
                                                                   transacao.Status,
                                                                   transacao.TotalParcelas,
                                                                   transacao.NumeroParcela,
                                                                   transacao.TransferenciaID,
                                                                   transacao.ParcelaId)).ToList();
        }
        public async Task DeleteTransacaoAsync(Guid id)
        {
            var transacao = await GetByIdAsync(id);
            if(transacao != null)
            {
                transacao.EliminarTransacao(id);
                await UpdateAsync(transacao);
            }
        }
        public async Task UpdateTransacaoAsync(Transacao transacao)
        {
            await UpdateAsync(transacao);
        }
    }
}
