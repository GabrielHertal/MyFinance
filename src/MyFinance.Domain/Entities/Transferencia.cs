using MyFinance.Domain.Common;

namespace MyFinance.Domain.Entities
{
    public class Transferencia : EntidadeAuditavel
    {
        public Guid ContaOrigemId { get; private set; }
        public Guid ContaDestinoId { get; private set; }
        public Guid CategoriaId { get; private set; }
        public Guid UsuarioId { get; private set; }
        public string Descricao { get; private set; } = string.Empty;
        public decimal Valor { get; private set; }
        public DateTime DataTransferencia { get; private set; }

        public Transferencia(Guid contaorigemId,
                             Guid contadestinoId,
                             Guid usuarioId,
                             string descricao,
                             decimal valor,
                             DateTime datatransferencia,
                             Guid categoriaId)
        {
            if (contaorigemId == Guid.Empty)
                throw new ArgumentException("A conta de origem é obrigatória.", nameof(contaorigemId));
            if (contadestinoId == Guid.Empty)
                throw new ArgumentException("A conta de destino é obrigatória.", nameof(contadestinoId));
            if (ContaOrigemId == ContaDestinoId)
                throw new ArgumentException("As contas de origem e destino devem ser diferentes.");
            if (usuarioId == Guid.Empty)
                throw new ArgumentException("O Id do usuário não pode ser vazio.", nameof(usuarioId));
            if (string.IsNullOrWhiteSpace(descricao))
                throw new ArgumentException("A descrição da transferência é obrigatória.", nameof(descricao));
            if (descricao.Length > 200)
                throw new ArgumentException("A descrição não pode ultrapassar 200 caracteres.", nameof(descricao));
            if (valor < 0)
                throw new ArgumentOutOfRangeException(nameof(valor), "O valor da transferência deve ser maior que zero.");
            ContaOrigemId = contaorigemId;
            ContaDestinoId = contadestinoId;
            UsuarioId = usuarioId;
            Descricao = descricao.Trim();
            Valor = valor;
            DataTransferencia = datatransferencia;
            CategoriaId = categoriaId;
        }
        protected Transferencia()
        {
        }
    }
}