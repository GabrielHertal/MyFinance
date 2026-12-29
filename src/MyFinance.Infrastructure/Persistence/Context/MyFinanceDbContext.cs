using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using MyFinance.Infrastructure.Identity;
using MyFinance.Domain.Entities;

namespace MyFinance.Infrastructure.Persistence.Context
{
    public class MyFinanceDbContext : IdentityDbContext<ApplicationUser, IdentityRole<Guid>,Guid>
    {
        public MyFinanceDbContext(DbContextOptions<MyFinanceDbContext> options) 
            : base(options) 
        {
        }
        public DbSet<Conta> Conta => Set<Conta>();
        public DbSet<Cartao> Cartao => Set<Cartao>();
        public DbSet<Transacao> Transacao => Set<Transacao>();  
        public DbSet<Categoria> Categoria => Set<Categoria>();
        public DbSet<Parcelamento> Parcelamento => Set<Parcelamento>();
        public DbSet<Transferencia> Transferencia => Set<Transferencia>();
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            builder.ApplyConfigurationsFromAssembly(typeof(MyFinanceDbContext).Assembly);
            builder.Entity<ApplicationUser>(entity =>
            {
                entity.ToTable("AspNetUsers");
            });
            builder.Entity<IdentityRole<Guid>>().HasData(
                new IdentityRole<Guid>
                {
                    Id = Guid.Parse("d8f6c219-6ac6-4e90-935c-dca08df3fb6b"),
                    Name = "User",
                    NormalizedName = "USER",
                    ConcurrencyStamp = "af30cb4c-47ef-4bfe-ab56-819844828499"
                },
                new IdentityRole<Guid>
                {
                    Id = Guid.Parse("7ae6cc60-4e50-4890-97cb-6ef4816d8654"),
                    Name = "Admin",
                    NormalizedName = "ADMIN",
                    ConcurrencyStamp = "eb5ccbb1-dff8-4f78-8d10-84cc306f2db3"
                }
            );
        }
    }
}