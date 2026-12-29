using Microsoft.EntityFrameworkCore;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using MyFinance.Application.Interfaces.Repositories;
using MyFinance.Infrastructure.Persistence;
using MyFinance.Infrastructure.Persistence.Context;
using MyFinance.Infrastructure.Repositories;
using MyFinance.Infrastructure.Identity;
using MyFinance.Application.Interfaces.Services;

namespace MyFinance.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddDbContext<MyFinanceDbContext>(options =>
            {
                options.UseNpgsql(configuration.GetConnectionString("DefaultConnection"));
            });
            var jwtSection = configuration.GetSection(JwtSettings.SectionName);
            var jwtSettings = jwtSection.Get<JwtSettings>()
                ?? throw new InvalidOperationException("A configuração Jwt é obrigatória.");
            if (Encoding.UTF8.GetByteCount(jwtSettings.Key) < 32)
                throw new InvalidOperationException("Jwt:Key deve possuir pelo menos 32 bytes.");

            services.Configure<JwtSettings>(jwtSection);
            services.AddIdentityCore<ApplicationUser>(options =>
                {
                    // Configurações de senhas
                    options.User.RequireUniqueEmail = true;
                    options.Password.RequireUppercase = true;
                    options.Password.RequireLowercase = true;
                    options.Password.RequireNonAlphanumeric = true;
                    options.Password.RequiredLength = 8;
                    // Configurações de tentativas de login
                    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
                    options.Lockout.MaxFailedAccessAttempts = 5;
                    options.Lockout.AllowedForNewUsers = true;
                })
                .AddRoles<IdentityRole<Guid>>()
                .AddSignInManager()
                .AddEntityFrameworkStores<MyFinanceDbContext>()
                .AddDefaultTokenProviders();
            services.AddAuthentication(options =>
            {
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            })
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,
                        ValidIssuer = jwtSettings.Issuer,
                        ValidAudience = jwtSettings.Audience,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Key)),
                        ClockSkew = TimeSpan.FromSeconds(30)
                    };
                })
                .AddCookie(IdentityConstants.ApplicationScheme,options =>
                {
                    options.Cookie.Name = "MyFinance.Identity";
                    options.Cookie.HttpOnly = true;
                    options.Cookie.SecurePolicy = Microsoft.AspNetCore.Http.CookieSecurePolicy.Always;
                    options.Cookie.SameSite = Microsoft.AspNetCore.Http.SameSiteMode.Strict;
                    options.ExpireTimeSpan = TimeSpan.FromHours(8);
                    options.SlidingExpiration = true;
                });
            services.AddCors(options =>
            {
                options.AddPolicy("Frontend", policy =>
                {
                    policy.AllowAnyHeader()
                          .AllowAnyMethod()
                          .AllowCredentials()
                          .WithOrigins("http://localhost:5173", "http://localhost:4173", "https://21jz07sm-4173.brs.devtunnels.ms");
                });
            });
            services.AddAuthorization();
            services.AddScoped<ITokenService, JwtTokenService>();
            services.AddScoped<IUnitofWork, UnitofWork>();
            services.AddScoped<IContaRepository, ContaRepository>();
            services.AddScoped<ICategoriaRepository, CategoriaRepository>();
            services.AddScoped<ICartaoRepository, CartaoRepository>();
            services.AddScoped<IParcelamentoRepository, ParcelamentoRepository>();
            services.AddScoped<ITransacaoRepository, TransacaoRepository>();
            services.AddScoped<ITransferenciaRepository, TransferenciaRepository>();
            return services;
        }
    }
}
