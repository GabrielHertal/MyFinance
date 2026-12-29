using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyFinance.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AtualizaTabelaTransferencia : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "CategoriaId",
                table: "Transferencias",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_Transferencias_CategoriaId",
                table: "Transferencias",
                column: "CategoriaId");

            migrationBuilder.AddForeignKey(
                name: "FK_Transferencias_Categoria_CategoriaId",
                table: "Transferencias",
                column: "CategoriaId",
                principalTable: "Categoria",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Transferencias_Categoria_CategoriaId",
                table: "Transferencias");

            migrationBuilder.DropIndex(
                name: "IX_Transferencias_CategoriaId",
                table: "Transferencias");

            migrationBuilder.DropColumn(
                name: "CategoriaId",
                table: "Transferencias");
        }
    }
}
