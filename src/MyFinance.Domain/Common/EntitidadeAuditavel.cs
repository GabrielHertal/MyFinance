namespace MyFinance.Domain.Common
{
    public class EntitidadeAuditavel : BaseEntidade
    {
        public DateTime DataCriacao { get; private set; } = DateTime.UtcNow.AddHours(-3);
        public DateTime? DataAtualizacao { get; private set; }
        protected void AtualizarDataAtualizacao()
        {
            DataAtualizacao = DateTime.UtcNow;
        }
    }
}
