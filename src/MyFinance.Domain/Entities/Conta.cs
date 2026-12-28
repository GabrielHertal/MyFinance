using MyFinance.Domain.Common;
using MyFinance.Domain.Enums;

namespace MyFinance.Domain.Entities
{
    public class Conta : EntitidadeAuditavel
    {
        public string Nome { get; private set; } = default!;
        public decimal Saldo_Inicial { get; private set; }
        public Guid UsuarioId { get; private set; }
        public TipoConta Tipo { get; private set; }
        public bool Ativo { get; private set; } = true;
        public string? Pix { get; private set; }
        public string? Observacao { get; private set; }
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
        public void AtualizarNome(string nome)
        {
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("O nome da conta não pode ser vazio!", nameof(nome));
            Nome = nome;
            AtualizarDataAtualizacao();
        }
        public void AtualizarSaldoInicial(decimal value)
        {
            Saldo_Inicial = value;
            AtualizarDataAtualizacao();
        }
        public void AlteraTipoConta(TipoConta tipoConta)
        {
            if (tipoConta == Tipo)
                return;
            Tipo = tipoConta;
            AtualizarDataAtualizacao();
        }
        public void AtualizarPIX(string pix)
        {
            Pix = pix;
            AtualizarDataAtualizacao();
        }
        public void AtualizarDescricao(string observacao)
        {
            Observacao = observacao;
            AtualizarDataAtualizacao();
        }
        public Conta(Guid usuarioId, string nome, decimal saldo, TipoConta tipoConta, string pix, string observacao)
        {
            if (usuarioId == Guid.Empty)
                throw new ArgumentException("O Id do usuário não pode ser vazio!", nameof(usuarioId));
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("O nome da conta não pode ser vazio!", nameof(nome));
            if (saldo < 0)
                throw new ArgumentException("O saldo da conta deve ser positivo!", nameof(saldo));
            UsuarioId = usuarioId;
            Nome = nome;
            Saldo_Inicial = saldo;
            Tipo = tipoConta;
            Pix = pix;
            Observacao = observacao;
        }
        protected Conta()
        {
        }
    }
}