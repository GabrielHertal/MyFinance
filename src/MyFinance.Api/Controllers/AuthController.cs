using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using MyFinance.Application.DTOs;
using MyFinance.Application.Interfaces.Services;
using MyFinance.Infrastructure.Identity;
using System.Globalization;
using System.Security.Claims;

namespace MyFinance.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private const string LoginProvider = "MyFinance";
    private const string RefreshTokenName = "RefreshTokenHash";
    private const string RefreshTokenExpiryName = "RefreshTokenExpiresAtUtc";
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly ITokenService _tokenService;

    public AuthController(UserManager<ApplicationUser> userManager, SignInManager<ApplicationUser> signInManager, ITokenService tokenService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
    }
    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var user = new ApplicationUser { Nome = request.Nome, Email = request.Email, UserName = request.Email };
        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            var identity_error = _userManager.ErrorDescriber.DuplicateEmail(request.Email);
            var erros = result.Errors.Select(erro => new { erro.Code, erro.Description }).ToArray();
            if (erros.Any(e => e.Code == nameof(IdentityErrorDescriber.DuplicateEmail)))
                return Conflict(new { Code = StatusCodes.Status409Conflict, message = "E-mail já cadastrado." });
            if (erros.Any(erro => erros.Any(e => e.Code == nameof(IdentityErrorDescriber.DuplicateEmail) ||
                                                 e.Code == nameof(IdentityErrorDescriber.PasswordTooShort) ||
                                                 e.Code == nameof(IdentityErrorDescriber.PasswordRequiresNonAlphanumeric) ||
                                                 e.Code == nameof(IdentityErrorDescriber.PasswordRequiresUpper) ||
                                                 e.Code == nameof(IdentityErrorDescriber.PasswordRequiresLower))))
            {
                return BadRequest(new
                {
                    Code = StatusCodes.Status400BadRequest,
                    message = "Senha inválida. A senha deve ter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas, números e caracteres especiais."
                });
            }
            return BadRequest(result);
        }
        await _userManager.AddToRoleAsync(user, "USER");
        var token = await CreateAndStoreTokensAsync(user);
        SetRefreshTokenCookie(token.RefreshToken, token.RefreshTokenExpiresAtUtc);
        return Created(string.Empty, new LoginResponse(new TokenResponse(token.AccessToken, token.AccessTokenExpiresAtUtc,token.RefreshToken,token.RefreshTokenExpiresAtUtc), user.Id));
    }
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
    {
        if (request is null)
        {
            return BadRequest(new
            {
                Code = StatusCodes.Status400BadRequest,
                Message = "Requisição inválida."
            });
        }
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null)
            return Unauthorized(new
            {
                Code = StatusCodes.Status401Unauthorized,
                message = "E-mail ou senha inválidos."
            });
        var result = await _signInManager.PasswordSignInAsync(user, request.Password, false, true);
        if (result.IsLockedOut)
        {
            return Unauthorized(new
            {
                Code = StatusCodes.Status401Unauthorized,
                message = "Não foi possível realizar o login. Tente novamente em alguns minutos."
            });
        }
        if (!result.Succeeded)
        {
            return Unauthorized(new
            {
                Code = StatusCodes.Status401Unauthorized,
                message = "E-mail ou senha inválidos."
            });
        }
        var token = await CreateAndStoreTokensAsync(user);
        SetRefreshTokenCookie(token.RefreshToken, token.RefreshTokenExpiresAtUtc);
        return Ok(new LoginResponse(new TokenResponse(token.AccessToken, token.AccessTokenExpiresAtUtc,token.RefreshToken,token.RefreshTokenExpiresAtUtc), user.Id));
    }
    [AllowAnonymous]
    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(RefreshTokenRequest request)
    {
        if (request is null || string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            ClearRefreshTokenCookie();
            return Unauthorized(new
            {
                Code = StatusCodes.Status401Unauthorized,
                Message = "Refresh Token inválido ou ausente!"
            });
        }
        var user = await _userManager.FindByIdAsync(request.UserId.ToString());
        if (user is null)
        {
            ClearRefreshTokenCookie();
            return Unauthorized(new
            {
                Code = StatusCodes.Status401Unauthorized,
                Message = "Refresh Token inválido"
            });
        }

        var storedHash = await _userManager.GetAuthenticationTokenAsync(user, LoginProvider, RefreshTokenName);
        var storedExpiry = await _userManager.GetAuthenticationTokenAsync(user, LoginProvider, RefreshTokenExpiryName);
        var validExpiry = DateTime.TryParse(
            storedExpiry,
            CultureInfo.InvariantCulture,
            DateTimeStyles.RoundtripKind,
            out var expirestAt);

        if (storedHash is null
            || !_tokenService.VerifyRefreshToken(request.RefreshToken, storedHash)
            || !validExpiry
            || expirestAt <= DateTime.UtcNow.AddHours(-3))
        {
            ClearRefreshTokenCookie();
            return Unauthorized(new
            {
                Code = StatusCodes.Status401Unauthorized,
                Message = "Refresh Token inválido ou expirado"
            });
        }
        var token = await CreateAndStoreTokensAsync(user);
        SetRefreshTokenCookie(token.RefreshToken, token.RefreshTokenExpiresAtUtc);
        return Ok(new
        {
            token = new TokenResponse(
                token.AccessToken,
                token.AccessTokenExpiresAtUtc,
                token.RefreshToken,
                token.RefreshTokenExpiresAtUtc)
        });
    }
    [Authorize]
    [HttpPost("{userId:guid}/revoke")]
    public async Task<IActionResult> Revoke(Guid userId)
    {
        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Unauthorized();

        await _userManager.RemoveAuthenticationTokenAsync(user, LoginProvider, RefreshTokenName);

        await _userManager.RemoveAuthenticationTokenAsync(user, LoginProvider, RefreshTokenExpiryName);
        await _signInManager.SignOutAsync();
        ClearRefreshTokenCookie();
        return NoContent();
    }
    [Authorize]
    [HttpGet("{userId:guid}/nome")]
    public async Task<IActionResult> GetNome(Guid userId)
    {
        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return NotFound(new { Code = StatusCodes.Status404NotFound, message = "Usuário não encontrado." });
        return Ok(new { user.Nome });
    }
    private async Task<TokenDto> CreateAndStoreTokensAsync(ApplicationUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var token = _tokenService.Generate(user.Id, user.Email!, roles);
        var result = await _userManager.SetAuthenticationTokenAsync(user,
                                                       LoginProvider,
                                                       RefreshTokenName,
                                                       _tokenService.HashRefreshToken(token.RefreshToken));
        if (!result.Succeeded)
            throw new InvalidOperationException(
                "Erro ao armazenar o refresh token.");
        await _userManager.SetAuthenticationTokenAsync(user,
                                                       LoginProvider,
                                                       RefreshTokenExpiryName,
                                                       token.RefreshTokenExpiresAtUtc.ToString("O", CultureInfo.InvariantCulture));        
        return token;
    }
    private void SetRefreshTokenCookie(string refreshToken, DateTime refreshtokenexpiration)
    {
        var options = new CookieOptions
        {
            HttpOnly = true,
            Expires = refreshtokenexpiration,
            SameSite = SameSiteMode.Strict,
            Secure = true,
            Path = "/api/auth"
        };
        Response.Cookies.Append("refreshToken", refreshToken, options);
    }
    private void ClearRefreshTokenCookie()
    {
        Response.Cookies.Delete("refreshToken", new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = "/api/auth"
        });
    }
}