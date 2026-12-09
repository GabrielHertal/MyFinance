using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Services;
using MyFinance.Infrastructure.Identity;

namespace MyFinance.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private const string LoginProvider = "MyFinance";
    private const string RefreshTokenName = "RefreshTokenHash";
    private const string RefreshTokenExpiryName = "RefreshTokenExpiresAtUtc";
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;

    public AuthController(UserManager<ApplicationUser> userManager, ITokenService tokenService)
    {
        _userManager = userManager;
        _tokenService = tokenService;
    }
    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var user = new ApplicationUser { Nome = request.Nome, Email = request.Email, UserName = request.Email};
        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            var erros = result.Errors.Select(erro => new {erro.Code, erro.Description}).ToArray();
            if(erros.Any(e => e.Code == "DuplicateEmail"))
                return Conflict(new { code = StatusCodes.Status409Conflict, message = "E-mail já cadastrado." });
            if (erros.Any(erro => erros.Any(e => e.Code == "PasswordTooShort" || 
                                                 e.Code == "PasswordRequiresNonAlphanumeric" || 
                                                 e.Code == "PasswordRequiresDigit" || 
                                                 e.Code == "PasswordRequiresUpper" || 
                                                 e.Code == "PasswordRequiresLower")))
            {
                return BadRequest(new { code = StatusCodes.Status400BadRequest,
                                        message = "Senha inválida. A senha deve ter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas, números e caracteres especiais." });
            }
            return BadRequest(result);
        }
        await _userManager.AddToRoleAsync(user, "USER");
        var token = await CreateAndStoreTokensAsync(user);
        return Created(string.Empty, new { token });
    }
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null || !await _userManager.CheckPasswordAsync(user, request.Password))
            return Unauthorized(new { code = StatusCodes.Status401Unauthorized, message = "E-mail ou senha inválidos." });

        return Ok(new { token = await CreateAndStoreTokensAsync(user), userId = user.Id });
    }
    [AllowAnonymous]
    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(RefreshTokenRequest request)
    {
        var user = await _userManager.FindByIdAsync(request.UserId.ToString());
        if (user is null)
            return Unauthorized(new { code = StatusCodes.Status401Unauthorized, message = "Refresh token inválido." });

        var storedHash = await _userManager.GetAuthenticationTokenAsync(user, LoginProvider, RefreshTokenName);
        var storedExpiry = await _userManager.GetAuthenticationTokenAsync(user, LoginProvider, RefreshTokenExpiryName);
        var validExpiry = DateTime.TryParse(storedExpiry, CultureInfo.InvariantCulture,
            DateTimeStyles.RoundtripKind, out var expiresAt);

        if (storedHash is null || !_tokenService.VerifyRefreshToken(request.RefreshToken, storedHash) ||
            !validExpiry || expiresAt <= DateTime.UtcNow)
            return Unauthorized(new { code = StatusCodes.Status401Unauthorized , message = "Refresh token inválido ou expirado." });

        return Ok(new { token = await CreateAndStoreTokensAsync(user) });
    }
    [Authorize]
    [HttpPost("revoke/{userId:guid}")]
    public async Task<IActionResult> Revoke(Guid userId)
    {
        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user is not null)
        {
            await _userManager.RemoveAuthenticationTokenAsync(user, LoginProvider, RefreshTokenName);
            await _userManager.RemoveAuthenticationTokenAsync(user, LoginProvider, RefreshTokenExpiryName);
        }
        return NoContent();
    }
    [Authorize]
    [HttpGet("{userId:guid}/nome")]
    public async Task<IActionResult> GetNome(Guid userId)
    {
        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return NotFound(new { code = StatusCodes.Status404NotFound, message = "Usuário não encontrado." });
        return Ok(new { user.Nome });
    }

    private async Task<TokenDto> CreateAndStoreTokensAsync(ApplicationUser user)
    {
        try
        {
            var roles = await _userManager.GetRolesAsync(user);
            var token = _tokenService.Generate(user.Id, user.Email!, roles);
            await _userManager.SetAuthenticationTokenAsync(user, LoginProvider, RefreshTokenName, _tokenService.HashRefreshToken(token.RefreshToken));
            await _userManager.SetAuthenticationTokenAsync(user, LoginProvider, RefreshTokenExpiryName, token.RefreshTokenExpiresAtUtc.ToString("O", CultureInfo.InvariantCulture));
            return token;
        }
        catch
        {
            throw;
        }
    }
}