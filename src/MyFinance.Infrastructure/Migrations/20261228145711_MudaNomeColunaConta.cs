using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyFinance.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class MudaNomeColunaConta : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Saldo",
                table: "Conta");

            migrationBuilder.AddColumn<decimal>(
                name: "Saldo_Inicial",
                table: "Conta",
                type: "numeric(15,2)",
                nullable: false,
                defaultValue: 0m,
                comment: "Saldo Inicial da conta, utilizado para calcular saldo atual da conta");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Saldo_Inicial",
                table: "Conta");

            migrationBuilder.AddColumn<decimal>(
                name: "Saldo",
                table: "Conta",
                type: "numeric(15,2)",
                nullable: false,
                defaultValue: 0m);
        }
    }
}
