using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyFinance.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AdicionaObservacaoConta : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Eliminado",
                table: "Transacoes",
                type: "boolean",
                nullable: false,
                defaultValue: false,
                comment: "Define se a transacao foi eliminada ou não");

            migrationBuilder.AddColumn<string>(
                name: "Observacao",
                table: "Conta",
                type: "varchar(500)",
                nullable: true,
                comment: "Descricao/observacao da conta");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Eliminado",
                table: "Transacoes");

            migrationBuilder.DropColumn(
                name: "Observacao",
                table: "Conta");
        }
    }
}
