using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace MyFinance.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class CriaRolesIdentity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "Limite",
                table: "Cartao",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { new Guid("7ae6cc60-4e50-4890-97cb-6ef4816d8654"), "eb5ccbb1-dff8-4f78-8d10-84cc306f2db3", "Admin", "ADMIN" },
                    { new Guid("d8f6c219-6ac6-4e90-935c-dca08df3fb6b"), "af30cb4c-47ef-4bfe-ab56-819844828499", "User", "USER" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: new Guid("7ae6cc60-4e50-4890-97cb-6ef4816d8654"));

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: new Guid("d8f6c219-6ac6-4e90-935c-dca08df3fb6b"));

            migrationBuilder.DropColumn(
                name: "Limite",
                table: "Cartao");
        }
    }
}
