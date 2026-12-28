using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyFinance.Domain.Entities;
using MyFinance.Infrastructure.Identity;

namespace MyFinance.Infrastructure.Persistence.Configurations
{
    public class ContaConfiguration : IEntityTypeConfiguration<Conta>
    {
        public void Configure(EntityTypeBuilder<Conta> builder)
        {
            builder.ToTable("Conta");
            builder.HasKey(c => c.Id);
            builder.Property(c => c.Id)
                .HasColumnType("uuid")
                .IsRequired();
            builder.Property(c => c.Nome)
                .HasColumnType("varchar(100)")
                .IsRequired()
                .HasMaxLength(100);
            builder.Property(c => c.Saldo_Inicial)
                .IsRequired()
                .HasComment("Saldo Inicial da conta, utilizado para calcular saldo atual da conta")
                .HasColumnType("decimal(15,2)")
                .HasDefaultValue(0.00);
            builder.Property(c => c.Tipo)
                .HasComment("Tipo de conta: 1 - Saldo_Conta, 2 - Poupança, 3 - Dinheiro, 4 - Investimentos")
                .HasColumnType("int")
                .HasConversion<int>()
                .IsRequired();
            builder.Property(c => c.Ativo)
                .HasColumnType("boolean")
                .IsRequired()
                .HasDefaultValue(true);
            builder.Property(c => c.DataCriacao)
                .HasColumnType("timestamptz")
                .HasDefaultValueSql("CURRENT_TIMESTAMP");
            builder.Property(c => c.Pix)
                .HasColumnType("varchar(100)")
                .HasComment("Chave Pix configurada na conta");
            builder.Property(c => c.Observacao)
                .HasColumnType("varchar(500)")
                .HasComment("Descricao/observacao da conta");
            //Foregn Key
            builder.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(c => c.UsuarioId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}