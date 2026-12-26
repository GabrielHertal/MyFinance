using MyFinance.Domain.Common;
using MyFinance.Domain.Enums;

namespace MyFinance.Domain.Entities
{
    public class Categoria : EntitidadeAuditavel
    {
        public string Nome { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public Guid UsuarioId { get; private set; }
        public bool Ativo { get; set; } = true;
        public TipoCategoria TipoCategoria { get; set; }
        public Categoria(string nome, string descricao, Guid usuarioId, TipoCategoria tipo)
        {
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("O nome da categoria não pode ser vazio!", nameof(nome));
            if (usuarioId == Guid.Empty)
                throw new ArgumentNullException("O Id do usuário não pode ser vazio!", nameof(usuarioId));
            Nome = nome;
            Descricao = descricao;
            UsuarioId = usuarioId;
            TipoCategoria = tipo;
        }
        public void Ativar()
        {
            Ativo = true;
            AtualizarDataAtualizacao();
        }
        public void Desativar()
        {
            Ativo = false;
            AtualizarDataAtualizacao();
        }
        public void Atualizar(string nome, string descricao, TipoCategoria tipo)
        {
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("O nome da categoria não pode ser vazio!", nameof(nome));
            Nome = nome;
            Descricao = descricao;
            TipoCategoria = tipo;
            AtualizarDataAtualizacao();
        }   
        protected Categoria()
        {
        }
    }
}