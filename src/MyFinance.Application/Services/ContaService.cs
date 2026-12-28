using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Application.Interfaces.Services;
using MyFinance.Domain.Entities;
using MyFinance.Shared.Results;

namespace MyFinance.Application.Services
{
    public class ContaService : IContaService
    {
        private readonly IContaRepository _contarepository;
        private readonly IUnitofWork _unitofwork;
        public ContaService(IContaRepository contarepository, IUnitofWork unitofwork)
        {
            _contarepository = contarepository;
            _unitofwork = unitofwork;
        }
        public async Task<Result<Guid>> CreateContaAsync(CriarContaRequest request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);
            var conta = new Conta(request.UsuarioId
                                , request.nome
                                , request.saldoInicial
                                , request.tipo
                                , request.pix
                                , request.observacao);
            try
            {
                await _contarepository.CreateContaAsync(conta);
                await _unitofwork.SaveChangesAsync(cancellationToken);
                return conta.Id;
            }
            catch(Exception ex)
            {
                return Result<Guid>.Failure(Error.Unexpected(ex.Message));
            }
        }
        public async Task<Result<IReadOnlySet<ContaDto>>> GetContaByIdAsync(Guid contaId, CancellationToken cancellationToken = default)
        {
            try
            {
                var conta = await _contarepository.GetContaByIdAsync(contaId);
                if (conta == null) return Result<IReadOnlySet<ContaDto>>.Failure(Error.NotFound("Conta não encontrada"));
                var contaDto = new ContaDto(conta.Id, conta.Nome, conta.Saldo_Inicial, conta.UsuarioId, conta.Tipo, conta.Pix!, conta.Ativo, conta.Observacao!);
                IReadOnlySet<ContaDto> contas = new HashSet<ContaDto> { contaDto };
                return Result<IReadOnlySet<ContaDto>>.Success(contas);
            }
            catch(Exception ex)
            {
                return Result<IReadOnlySet<ContaDto>>.Failure(Error.Unexpected(ex.Message));
            }
        }
        public async Task<Result<IReadOnlyList<ContaDto>>> GetContasByUserAsync(Guid usuarioId, CancellationToken cancellationToken = default)
        {
            try
            {
                var contas = await _contarepository.GetContasByUserAsync(usuarioId,cancellationToken);
                return Result<IReadOnlyList<ContaDto>>.Success(contas);
            }
            catch(Exception ex)
            {
                return Result<IReadOnlyList<ContaDto>>.Failure(Error.Unexpected(ex.Message));
            }
        }
        public async Task<Result> ActivateContaAsync(Guid contaId, CancellationToken cancellationToken = default)
        {
            try
            {
                var conta = await _contarepository.GetContaByIdAsync(contaId);
                if (conta == null) return Result.Failure(Error.NotFound("Conta não encontrada"));
                await _contarepository.ActivateContaAsync(contaId);
                await _unitofwork.SaveChangesAsync(cancellationToken);
                return Result.Success();
            }
            catch(Exception ex)
            {
                return Result.Failure(Error.Unexpected(ex.Message));
            }
        }
        public async Task<Result> UpdateContaAsync(ContaDto request, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(request);
            try
            {
                var conta = await _contarepository.GetContaByIdAsync(request.Id);
                if (conta is null) return Result.Failure(Error.NotFound("Conta não encontrada"));
                conta.AtualizarNome(request.nome);
                conta.AlteraTipoConta(request.Tipo);
                conta.AtualizarPIX(request.pix);
                conta.AtualizarSaldoInicial(request.Saldo);
                conta.AtualizarDescricao(request.observacao);
                await _contarepository.UpdateContaAsync(conta);
                await _unitofwork.SaveChangesAsync(cancellationToken);
                return Result.Success();
            }
            catch(Exception ex)
            {
                return Result.Failure(Error.Validation(ex.Message));
            }
        }
        public async Task<Result> DeleteContaAsync(Guid contaId, CancellationToken cancellationToken = default)
        {
            try
            {
                var conta = await _contarepository.GetContaByIdAsync(contaId);
                if (conta == null) return Result.Failure(Error.NotFound("Conta não encontrada"));
                await _contarepository.DeleteContaAsync(contaId);
                await _unitofwork.SaveChangesAsync(cancellationToken);
                return Result.Success();
            }
            catch(Exception ex)
            {
                return Result.Failure(Error.Unexpected(ex.Message));
            }
        }
    }
}