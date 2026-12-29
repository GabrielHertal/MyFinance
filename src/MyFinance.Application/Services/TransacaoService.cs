using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Application.Interfaces.Services;
using MyFinance.Domain.Entities;
using MyFinance.Domain.Enums;
using MyFinance.Shared.Results;

namespace MyFinance.Application.Services;

public sealed class TransacaoService : ITransacaoService
{
    private readonly ITransacaoRepository _transacaoRepository;
    private readonly ITransferenciaRepository _transferenciaRepository;
    private readonly IContaRepository _contaRepository;
    private readonly IUnitofWork _unitOfWork;

    public TransacaoService(ITransacaoRepository transacaoRepository,
                            ITransferenciaRepository transferenciaRepository,
                            IContaRepository contaRepository,
                            IUnitofWork unitOfWork)
    {
        _transacaoRepository = transacaoRepository;
        _transferenciaRepository = transferenciaRepository;
        _contaRepository = contaRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> CreateTransacaoAsync(CriarTransacaoRequest request,CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        try
        {
            var transacao = new Transacao(
                request.ContaId,
                request.CategoriaId,
                request.UsuarioId,
                request.Descricao,
                request.Valor,
                request.Tipo,
                request.DataTransacao,
                request.DataPagamento,
                request.Status);
            await _transacaoRepository.CreateTransacaoAsync(transacao);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return Result<Guid>.Success(transacao.Id);
        }
        catch (Exception ex)
        {
            return Result<Guid>.Failure(Error.Validation(ex.Message));
        }
    }

    public async Task<Result<Guid>> TransferirAsync(CriarTransferenciaRequest request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        if (request.ContaOrigemId == Guid.Empty || request.ContaDestinoId == Guid.Empty || request.UsuarioId == Guid.Empty)
            return Result<Guid>.Failure(Error.Validation("Usuário e contas de origem e destino são obrigatórios."));
        if (request.ContaOrigemId == request.ContaDestinoId)
            return Result<Guid>.Failure(Error.Validation("As contas de origem e destino devem ser diferentes."));
        if (request.Valor <= 0)
            return Result<Guid>.Failure(Error.Validation("O valor da transferência deve ser maior que zero."));
        if (string.IsNullOrWhiteSpace(request.Descricao))
            return Result<Guid>.Failure(Error.Validation("A descrição da transferência é obrigatória."));
        try
        {
            var origem = await _contaRepository.GetContaByIdAsync(request.ContaOrigemId);
            var destino = await _contaRepository.GetContaByIdAsync(request.ContaDestinoId);
            if (origem.UsuarioId != request.UsuarioId || destino.UsuarioId != request.UsuarioId)
                return Result<Guid>.Failure(Error.Validation("As duas contas precisam pertencer ao usuário informado."));
            if (!origem.Ativo || !destino.Ativo)
                return Result<Guid>.Failure(Error.Validation("Não é possível transferir usando uma conta inativa."));

            var transferencia = new Transferencia(
                contaorigemId: request.ContaOrigemId,
                contadestinoId: request.ContaDestinoId,
                usuarioId: request.UsuarioId,
                descricao: request.Descricao,
                valor: request.Valor,
                datatransferencia: request.DataTransferencia,
                categoriaId: request.CategoriaId);

            var dataPagamento = request.Status == StatusTransacao.Pago
                ? DateTime.Now
                : (DateTime?)null;

            var saida = new Transacao(
                contaId: request.ContaOrigemId,
                categoriaId: request.CategoriaId,
                usuarioId: request.UsuarioId,
                descricao: request.Descricao,
                valor: request.Valor,
                tipo: TipoTransacao.Pagamento,
                dataTransacao: request.DataTransferencia,
                dataPagamento: dataPagamento,
                status: request.Status,
                transferenciaId: transferencia.Id);

            var entrada = new Transacao(
                contaId: request.ContaDestinoId,
                categoriaId: request.CategoriaId,
                usuarioId: request.UsuarioId,
                descricao: request.Descricao,
                valor: request.Valor,
                tipo: TipoTransacao.Recebimento,
                dataTransacao: request.DataTransferencia,
                dataPagamento: dataPagamento,
                status: request.Status,
                transferenciaId: transferencia.Id);
            await _transferenciaRepository.CreateTransferenciaAsync(transferencia);
            await _transacaoRepository.CreateTransacaoAsync(saida);
            await _transacaoRepository.CreateTransacaoAsync(entrada);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return Result<Guid>.Success(transferencia.Id);
        }
        catch (KeyNotFoundException ex)
        {
            return Result<Guid>.Failure(Error.NotFound(ex.Message));
        }
        catch (Exception ex)
        {
            return Result<Guid>.Failure(Error.Validation(ex.Message));
        }
    }

    public async Task<Result<IReadOnlyList<TransacaoDto>>> GetTransacoesByUserIdAsync(
        Guid usuarioId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var transacoes = await _transacaoRepository.GetTransacoesByUserAsync(usuarioId, cancellationToken);
            return Result<IReadOnlyList<TransacaoDto>>.Success(transacoes);
        }
        catch (Exception ex)
        {
            return Result<IReadOnlyList<TransacaoDto>>.Failure(Error.Unexpected(ex.Message));
        }
    }

    public async Task<Result<IReadOnlySet<TransacaoDto>>> GetTransacaoByIdAsync(
        Guid transacaoId,
        CancellationToken cancellationToken = default)
    {
        if (transacaoId == Guid.Empty)
            return Result<IReadOnlySet<TransacaoDto>>.Failure(Error.Validation("TransacaoId vazio!"));

        try
        {
            var transacao = await _transacaoRepository.GetTransacaoByIdAsync(transacaoId);
            var dto = ToDto(transacao);
            IReadOnlySet<TransacaoDto> resultado = new HashSet<TransacaoDto> { dto };
            return Result<IReadOnlySet<TransacaoDto>>.Success(resultado);
        }
        catch (KeyNotFoundException ex)
        {
            return Result<IReadOnlySet<TransacaoDto>>.Failure(Error.NotFound(ex.Message));
        }
        catch (Exception ex)
        {
            return Result<IReadOnlySet<TransacaoDto>>.Failure(Error.Unexpected(ex.Message));
        }
    }

    public async Task<Result> UpdateTransacaoAsync(TransacaoDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        try
        {
            var transacao = await _transacaoRepository.GetTransacaoByIdAsync(request.Id);
            if (transacao.TransferenciaID.HasValue)
                return Result.Failure(Error.Validation("Edite a transferência pelo recurso de transferência para manter os dois lançamentos sincronizados."));
            if (!request.CategoriaId.HasValue)
                return Result.Failure(Error.Validation("Uma transação comum precisa ter uma categoria."));

            transacao.AtualizarCategoria(request.CategoriaId.Value);
            transacao.AtualizarConta(request.ContaId);
            transacao.AtualizarDataTransacao(request.DataTransacao);
            transacao.AtualizarDescricao(request.Descricao);
            transacao.AtualizarParcelas(request.Total_Parcelas);
            transacao.AtualizarValor(request.Valor);
            await _transacaoRepository.UpdateTransacaoAsync(transacao);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Success();
        }
        catch (KeyNotFoundException ex)
        {
            return Result.Failure(Error.NotFound(ex.Message));
        }
        catch (Exception ex)
        {
            return Result.Failure(Error.Validation(ex.Message));
        }
    }

    public async Task<Result> DeleteTransacaoAsync(Guid transacaoId, CancellationToken cancellationToken = default)
    {
        try
        {
            var transacao = await _transacaoRepository.GetTransacaoByIdAsync(transacaoId);
            if (transacao.TransferenciaID.HasValue)
                return Result.Failure(Error.Validation("Não exclua apenas um lançamento da transferência; cancele a transferência completa."));

            await _transacaoRepository.DeleteTransacaoAsync(transacaoId);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Success();
        }
        catch (KeyNotFoundException ex)
        {
            return Result.Failure(Error.NotFound(ex.Message));
        }
        catch (Exception ex)
        {
            return Result.Failure(Error.Unexpected(ex.Message));
        }
    }
    private static TransacaoDto ToDto(Transacao transacao) => new(
        transacao.Id,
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
        transacao.TransferenciaID);
}