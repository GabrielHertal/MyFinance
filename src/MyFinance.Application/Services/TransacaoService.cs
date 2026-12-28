using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Application.Interfaces.Services;
using MyFinance.Domain.Entities;
using MyFinance.Shared.Results;

namespace MyFinance.Application.Services
{
    public class TransacaoService : ITransacaoService
    {
        private readonly ITransacaoRepository _transacaoRepository;
        private readonly IUnitofWork _unitofWork;

        public TransacaoService(ITransacaoRepository transacaoRepository, IUnitofWork unitofWork)
        {
            _transacaoRepository = transacaoRepository;
            _unitofWork = unitofWork;
        }

        public async Task<Result<Guid>> CreateTransacaoAsync(CriarTransacaoRequest request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);
            var transacao = new Transacao(request.ContaId,
                                          request.CategoriaId,
                                          request.UsuarioId,
                                          request.Descricao,
                                          request.Valor,
                                          request.Tipo,
                                          request.DataTransacao,
                                          request.DataPagamento,
                                          request.Status);
            await _transacaoRepository.CreateTransacaoAsync(transacao);
            await _unitofWork.SaveChangesAsync(cancellationToken);
            return transacao.Id;
        }
        public async Task<Result<IReadOnlyList<TransacaoDto>>> GetTransacoesByUserIdAsync(Guid usuarioId, CancellationToken cancellationToken = default)
        {
            try
            {
                var transacoes = await _transacaoRepository.GetTransacoesByUserAsync(usuarioId, cancellationToken);
                return Result<IReadOnlyList<TransacaoDto>>.Success(transacoes);
            }
            catch(Exception ex)
            {
                return Result<IReadOnlyList<TransacaoDto>>.Failure(Error.Unexpected(ex.Message));
            }
            
        }
        public async Task<Result<IReadOnlySet<TransacaoDto>>> GetTransacaoByIdAsync(Guid transacaoId, CancellationToken cancellationToken)
        {
            try
            {
                if (transacaoId == Guid.Empty)
                {
                    return Result<IReadOnlySet<TransacaoDto>>.Failure(Error.Validation("TransacaoId vazio!"));
                }

                var transacao = await _transacaoRepository.GetTransacaoByIdAsync(transacaoId);
                if (transacao is null)
                {
                    return Result<IReadOnlySet<TransacaoDto>>.Failure(Error.NotFound("Transação não encontrada!"));
                }

                var transacaoDto = new TransacaoDto(transacao.Id,
                                                    transacao.ContaId,
                                                    transacao.CategoriaId,
                                                    transacao.Descricao,
                                                    transacao.Valor,
                                                    transacao.Tipo,
                                                    transacao.DataTransacao,
                                                    transacao.DataPagamento,
                                                    transacao.Status,
                                                    transacao.TotalParcelas);
                IReadOnlySet<TransacaoDto> transacoes = new HashSet<TransacaoDto> { transacaoDto };
                return Result<IReadOnlySet<TransacaoDto>>.Success(transacoes);
            }
            catch (Exception ex)
            {
                return Result<IReadOnlySet<TransacaoDto>>.Failure(Error.Unexpected(ex.Message));
            }
        }
        public async Task<Result> UpdateTransacaoAsync(TransacaoDto request, CancellationToken cancellationToken)
        {
            ArgumentNullException.ThrowIfNull(request);
            try
            {
                var transacao = await _transacaoRepository.GetTransacaoByIdAsync(request.Id);
                if (transacao is null) return Result.Failure(Error.NotFound("Transação não encontrada!"));
                transacao.AtualizarCategoria(request.CategoriaId);
                transacao.AtualizarConta(request.ContaId);
                transacao.AtualizarDataTransacao(request.DataTransacao);
                transacao.AtualizarDescricao(request.Descricao);
                transacao.AtualizarParcelas(request.Total_Parcelas);
                transacao.AtualizarValor(request.Valor);
                await _transacaoRepository.UpdateTransacaoAsync(transacao);
                await _unitofWork.SaveChangesAsync(cancellationToken);
                return Result.Success();
            }
            catch(Exception ex)
            {
                return Result.Failure(Error.Validation(ex.Message)); 
            }
        }
        public async Task<Result> DeleteTransacaoAsync(Guid transacaoId, CancellationToken cancellationToken = default)
        {
            try
            {
                var transacao = await _transacaoRepository.GetTransacaoByIdAsync(transacaoId);
                if (transacao == null) return Result.Failure(Error.NotFound("Transacao não encontrada!"));
                await _transacaoRepository.DeleteTransacaoAsync(transacaoId);
                await _unitofWork.SaveChangesAsync(cancellationToken);
                return Result.Success();
            }
            catch (Exception ex)
            {
                return Result.Failure(Error.Unexpected(ex.Message));
            }
        }
    }
}