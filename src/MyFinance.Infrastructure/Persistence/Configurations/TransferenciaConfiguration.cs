using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyFinance.Domain.Entities;
using MyFinance.Infrastructure.Identity;

namespace MyFinance.Infrastructure.Persistence.Configurations;

public class TransferenciaConfiguration : IEntityTypeConfiguration<Transferencia>
{
    public void Configure(EntityTypeBuilder<Transferencia> builder)
    {
        builder.ToTable("Transferencias");
        builder.HasKey(transferencia => transferencia.Id);

        builder.Property(transferencia => transferencia.Id)
            .HasColumnType("uuid")
            .IsRequired();
        builder.Property(transferencia => transferencia.ContaOrigemId)
            .HasColumnType("uuid")
            .IsRequired();
        builder.Property(transferencia => transferencia.ContaDestinoId)
            .HasColumnType("uuid")
            .IsRequired();
        builder.Property(transferencia => transferencia.UsuarioId)
            .HasColumnType("uuid")
            .IsRequired();
        builder.Property(transferencia => transferencia.Descricao)
            .HasColumnType("varchar(200)")
            .HasMaxLength(200)
            .IsRequired();
        builder.Property(transferencia => transferencia.Valor)
            .HasColumnType("decimal(18,2)")
            .IsRequired();
        builder.Property(transferencia => transferencia.DataTransferencia)
            .HasColumnType("timestamptz")
            .IsRequired();
        builder.Property(transferencia => transferencia.CategoriaId)
            .HasColumnType("uuid")
            .IsRequired();
        //Foregn Key
        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(transferencia => transferencia.UsuarioId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Conta>()
            .WithMany()
            .HasForeignKey(transferencia => transferencia.ContaOrigemId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Conta>()
            .WithMany()
            .HasForeignKey(transferencia => transferencia.ContaDestinoId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Categoria>()
            .WithMany()
            .HasForeignKey(transferencia => transferencia.CategoriaId)
            .OnDelete(DeleteBehavior.Restrict);
        //INDEX
        builder.HasIndex(transferencia => transferencia.UsuarioId);
        builder.HasIndex(transferencia => transferencia.DataTransferencia);
        builder.HasIndex(transferencia => transferencia.CategoriaId);
    }
}