import { useState, type SyntheticEvent } from 'react';
import type { BankAccount } from '../types/BankTypes';
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.css";

export default function BankPage() {
	const [accounts, setAccounts] = useState<BankAccount[]>([]);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [nomebanco, setBanco] = useState('');
	const [tipo, setTipo] = useState('Conta corrente');
	const [saldo, setSaldo] = useState('');
	const [pix, setPix] = useState('');

	const resetForm = () => {
		setBanco('');
		setTipo('Conta corrente');
		setSaldo('');
	};

	const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
		event.preventDefault();
		resetForm();
		setIsModalOpen(false);
	};

	const formatCurrency = (value: number) =>
		new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

	return (
		<main className="min-vh-100 py-4 bg-light">
			<div className="container-xl">
				<header className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
					<div>
						<h1 className="h2 mb-1 text-dark">Contas bancárias</h1>
						<p className="text-secondary mb-0">Gerencie suas contas e saldos</p>
					</div>
					<button type="button" className="btn btn-primary px-4 py-2 fw-semibold" onClick={() => setIsModalOpen(true)}>
						<i className="bi bi-plus-lg me-2" aria-hidden="true" />
						Cadastrar conta
					</button>
				</header>

				{isModalOpen && (
					<div className="modal fade show d-block" tabIndex={-1} role="presentation" onClick={() => setIsModalOpen(false)} style={{ backgroundColor: 'rgba(16, 24, 40, 0.55)' }}>
						<div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg" role="document" onClick={(event) => event.stopPropagation()}>
							<section className="modal-content shadow" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
								<div className="modal-header">
									<h2 className="modal-title fs-5 w-100 text-center" id="account-modal-title">Cadastrar conta</h2>
									<button type="button" className="btn-close" aria-label="Fechar modal" onClick={() => setIsModalOpen(false)} />
								</div>
								<form onSubmit={handleSubmit}>
									<div className="modal-body">
										<div className="row g-3">
											<div className="col-md-6">
												<label className="form-label">Banco ou instituição</label>
												<input className="form-control" value={nomebanco} onChange={(event) => setBanco(event.target.value)} placeholder="Ex.: Banco do Brasil" required />
											</div>
											<div className="col-md-6">
												<label className="form-label">Tipo de conta</label>
												<select className="form-select" value={tipo} onChange={(event) => setTipo(event.target.value)}>
													<option>Conta corrente</option>
													<option>Conta poupança</option>
													<option>Dinheiro Físico</option>
													<option>Conta de investimento</option>
												</select>
											</div>
											<div className="col-md-6">
												<label className="form-label">Saldo inicial (R$)</label>
												<input className="form-control" type="number" step="0.01" value={saldo} onChange={(event) => setSaldo(event.target.value)} placeholder="0,00" />
											</div>
											<div className="col-md-6">
												<label className="form-label">Chave PIX</label>
												<input className="form-control" type="string" value={pix} onChange={(event) => setPix(event.target.value)} placeholder="CPF,Telefone,E-mail.." />
											</div>
										</div>
									</div>
									<div className="modal-footer">
										<button type="button" className="btn btn-outline-danger me-auto" onClick={() => setIsModalOpen(false)}>Cancelar</button>
										<button type="submit" className="btn btn-primary">Adicionar conta</button>
									</div>
								</form>
							</section>
						</div>
					</div>
				)}

				<section className="mt-4">
					<div className="d-flex align-items-center justify-content-between mb-3">
						<h2 className="h5 mb-0 text-dark">Suas contas</h2>
						<span className="badge text-bg-light border text-secondary fw-normal">
							{accounts.length} {accounts.length === 1 ? 'conta cadastrada' : 'contas cadastradas'}
						</span>
					</div>
					{accounts.length === 0 ? (
						<div className="card border border-2 border-dashed shadow-sm">
							<div className="card-body py-5 px-3 text-center">
								<div className="display-6 text-primary mb-2" aria-hidden="true">
									<i className="bi bi-bank" />
								</div>
								<p className="fw-semibold mb-1">Nenhuma conta cadastrada</p>
								<p className="text-secondary small mb-0">Preencha o formulário acima para adicionar sua primeira conta.</p>
							</div>
						</div>
					) : (
						<div className="row g-3">
							{accounts.map((account) => (
								<div className="col-12 col-md-6 col-xl-4" key={account.Id}>
									<article className="card h-100 border-0 shadow-sm">
										<div className="card-body p-4">
											<div className="d-flex align-items-start justify-content-between gap-3 mb-3">
												<div>
													<h3 className="h6 mb-1 text-dark">{account.Nome}</h3>
													<span className="text-secondary small">{account.Tipo}</span>
												</div>
												<span className="badge rounded-pill text-bg-primary bg-opacity-10 text-primary px-3 py-2">
													<i className="bi bi-check-circle me-1" aria-hidden="true" />Ativa
												</span>
											</div>
											<div className="border-top pt-3">
												<span className="text-secondary small">Saldo inicial</span>
												<p className="h4 mb-0 mt-1 fw-bold text-dark">{formatCurrency(account.Saldo)}</p>
											</div>
										</div>
									</article>
								</div>
							))}
						</div>
					)}
				</section>
			</div>
		</main>
	);
}
