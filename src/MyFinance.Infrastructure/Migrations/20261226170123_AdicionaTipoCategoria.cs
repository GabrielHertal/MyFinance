using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyFinance.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AdicionaTipoCategoria : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "TipoCategoria",
                table: "Categoria",
                type: "int",
                nullable: false,
                defaultValue: 0,
                comment: "Tipo Categoria: 1 = Despesas, 2 = Receitas = 2");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TipoCategoria",
                table: "Categoria");
        }
    }
}
