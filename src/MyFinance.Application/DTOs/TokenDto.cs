namespace MyFinance.Application.DTOs;

public sealed record TokenDto(string AccessToken, DateTime AccessTokenExpiresAtUtc, string RefreshToken, DateTime RefreshTokenExpiresAtUtc);
public record TokenResponse(string AccessToken, DateTime AcessTokenExpiresAtUtc, string RefreshToken, DateTime RefreshTokenExpiresAtUtc);