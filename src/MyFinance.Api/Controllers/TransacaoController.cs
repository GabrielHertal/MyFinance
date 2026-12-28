using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Services;

namespace MyFinance.Api.Controllers
{
    [Route("api/transacao")]
    [ApiController]
    [Authorize(Roles = "Admin, User")]
    public class TransacaoController : ControllerBase
    {
        private readonly ITransacaoService _transacaoService;
        public TransacaoController(ITransacaoService transacaoService)
        {
            _transacaoService = transacaoService;
        }
        [HttpPost("Create")]
        public async Task<IActionResult> CreateTransacao([FromBody] CriarTransacaoRequest request, CancellationToken cancellationToken)
        {
            var result = await _transacaoService.CreateTransacaoAsync(request, cancellationToken);
            if (result.IsSuccess)
                return Created(string.Empty, new { transacaoId = result.Value });
            return BadRequest(new
            {
                Erro = result.Errors.Select(e => new
                {
                    e.Code,
                    e.Message
                })
            });
        }
        [HttpGet("GetById")]
        public async Task<IActionResult> GetTransacaoById(Guid id, CancellationToken cancellationToken)
        {
            var result = await _transacaoService.GetTransacaoByIdAsync(id, cancellationToken);
            if (result.IsSuccess)
                return Ok(result.Value);
            return BadRequest(new
            {
                Erro = result.Errors.Select(e => new
                {
                    e.Code,
                    e.Message
                })
            }); 
        }
        [HttpGet("GetByUser")]
        public async Task<IActionResult> GetTransacaoByUser([FromQuery] Guid UserId, CancellationToken cancellationToken)
        {
            var result = await _transacaoService.GetTransacoesByUserIdAsync(UserId, cancellationToken);
            if (result.IsSuccess)
                return Ok(result.Value);
            return BadRequest(new
            {
                Erro = result.Errors.Select(e => new
                {
                    e.Code,
                    e.Message
                })
            });
        }
        [HttpPut("Update")]
        public async Task<IActionResult> UpdateTransacao([FromBody] TransacaoDto request, CancellationToken cancellationToken)
        {
            var result = await _transacaoService.UpdateTransacaoAsync(request, cancellationToken);
            if (result.IsSuccess)
                return Ok(result.IsSuccess);
            return BadRequest(new
            {
                Erro = result.Errors.Select(e => new
                {
                    e.Code,
                    e.Message
                })
            });
        }
        [HttpDelete("Delete")]
        public async Task<IActionResult> DeleteTransacoes([FromQuery] Guid TransacaoId, CancellationToken cancellationToken)
        {
            var result = await _transacaoService.DeleteTransacaoAsync(TransacaoId);
            if (result.IsSuccess)
                return Ok(result.IsSuccess);
            return BadRequest(new
            {
                Erro = result.Errors.Select(e => new
                {
                    e.Code,
                    e.Message
                })
            });
        }
    }
}