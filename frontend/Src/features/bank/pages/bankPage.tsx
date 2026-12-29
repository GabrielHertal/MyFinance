import { useEffect, useState} from 'react';
import { Dropdown } from 'bootstrap';
import { TipoContaDescricao, type BankAccountRequest, type BankAccountResponse, type BankAccountUpdateRequest,} from '../types/BankTypes';
import { useNavigate } from 'react-router-dom';
import { _bankservice } from '../services/BankService';

export default function BankPage() {
	const [accounts, setAccounts] = useState<BankAccountResponse[]>([]);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
	const [nomebanco, setBanco] = useState('');
	const [tipo, setTipo] = useState(1);
	const [saldo, setSaldo] = useState('0');
	const [pix, setPix] = useState('');
	const [observacao, setObservacao] = useState('');
	const [mostrarInativas, setMostrarInativas] = useState(false);
	const navigate = useNavigate();
	const token = localStorage.getItem("AuthToken");
	const userId = localStorage.getItem("UserId")
	const contasFiltradas = accounts.filter(conta => 
		mostrarInativas ? !conta.ativo : conta.ativo
	);
	function ResetForm(){
		setIsModalOpen(false);
		setEditingAccountId(null);
		setBanco('');
		setTipo(1);
		setSaldo('');
		setPix('');
	};
	async function FetchAccountAsync(){
		try{
			if(!userId || !token){
				navigate('/auth');
				return;
			}
			const contas = await _bankservice.GetContasByUser(userId);
			setAccounts(contas);
		}
		catch(error){
			console.error("Erro ao carregar contas: ", error);
			throw error;
		}
	};
	async function HandleSubmitAccount(event: React.FormEvent<HTMLFormElement>){
		event.preventDefault();
		if (!userId) {
			throw Error("Código de usuário vazio!");
		}
		try {
			if (editingAccountId) {
				const requestUpdate: BankAccountUpdateRequest = {
					id: editingAccountId,
					Nome: nomebanco,
					saldo: Number(saldo || 0),
					tipo: tipo as BankAccountUpdateRequest["tipo"],
					ativo: true,
					Pix: pix,
					usuarioId: userId,
					observacao: observacao
				};
				await _bankservice.UpdateConta(requestUpdate);
			} else {
				const requestCreate: BankAccountRequest = {
					nome: nomebanco,
					saldoInicial: Number(saldo || 0),
					Tipo: tipo as BankAccountRequest["Tipo"],
					ativo: true,
					Pix: pix,
					UsuarioId: userId,
					observacao: observacao
				};
				await _bankservice.CreateConta(requestCreate);
			}
		} catch (error) {
			console.error(editingAccountId ? "Erro ao editar conta: " : "Erro ao cadastrar conta: ", error);
		}
		finally{
			ResetForm();
			await FetchAccountAsync();
		}
	};
	async function HandleEditAccount(conta: BankAccountResponse){
		try{
			setEditingAccountId(conta.id);
			setBanco(conta.nome);
			setTipo(Number(conta.tipo));
			setSaldo(String(conta.saldo));
			setPix(conta.pix ?? '')
			setObservacao(conta.observacao?? '');
			setIsModalOpen(true);
		}
		catch (error){
			console.error(error)
			throw error
		}
	}
	async function HandleDeleteAccount(ContaId:string){
		try{
			await _bankservice.DeleteConta(ContaId);
			await FetchAccountAsync();
		}
		catch(error){
			console.error(error)
			throw error
		}
	}
	async function HandleActivateAccount(ContaId:string){
		try{
			await _bankservice.ActivateConta(ContaId);
			await FetchAccountAsync();
		}
		catch(error){
			console.error(error)
			throw error
		}
	}
	function formatCurrency(value: number): string {
		return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
	}
	useEffect(() =>{
		let ativo = true;
		async function carregarContas() {
		  try 
		  {
			if(!userId || !token){
				navigate('/auth');
				return;
			}
			const contas = await _bankservice.GetContasByUser(userId); 
			if (ativo) {
			  setAccounts(contas);
			}
		  } catch {
			if (ativo) {
			  navigate("/login");
			}
		  }
		}
		void carregarContas();
		return () => {
		  ativo = false;
		};	
	}, [navigate, token, userId]);
	return (
		<main className="min-vh-100 py-4 bg-light">
			<div className="container">
			<header className="mb-4 d-flex flex-column flex-sm-row gap-3 align-items-sm-center justify-content-sm-between">
				<div>
					<h1 className="h2 mb-1 text-dark">Contas bancárias</h1>
					<p className="text-secondary mb-0">
						Gerencie suas contas e saldos
					</p>
				</div>
				<div className="d-flex gap-2">
					<button type="button"
							className="btn btn-primary text-nowrap"
							onClick={() => { ResetForm(); setIsModalOpen(true); }}
					>
						<i className="bi bi-plus-lg me-2" aria-hidden="true" />
						Cadastrar conta
					</button>
				</div>
			</header>
				<div className="mb-3 d-flex gap-2" role="group" aria-label="Filtrar contas por status">
					<button type="button"
						className={`btn ${!mostrarInativas ? "btn-primary" : "btn-outline-secondary"}`}
						aria-pressed={!mostrarInativas}
						onClick={() => setMostrarInativas(false)}
					>
						Ativas ({accounts.filter((conta) => conta.ativo).length})
					</button>
					<button type="button"
						className={`btn ${mostrarInativas ? "btn-primary" : "btn-outline-secondary"}`}
						aria-pressed={mostrarInativas}
						onClick={() => setMostrarInativas(true)}
					>
						Inativas ({accounts.filter((conta) => !conta.ativo).length})
					</button>
				</div>
				{isModalOpen && (
					<div className="modal fade show d-block" tabIndex={-1} role="presentation" style={{ backgroundColor: 'rgba(16, 24, 40, 0.55)' }}>
						<div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg" role="document" onClick={(event) => event.stopPropagation()}>
							<section className="modal-content shadow" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
								<div className="modal-header">
									<h2 className="modal-title fs-5 w-100 text-center" id="account-modal-title">{editingAccountId ? 'Editar conta' : 'Cadastrar conta'}</h2>
									<button type="button" className="btn-close" aria-label="Fechar modal" onClick={() => ResetForm()} />
								</div>
								<form onSubmit={HandleSubmitAccount}>
									<div className="modal-body">
										<div className="row g-3">
											<div className="col-md-6">
												<label className="form-label">Banco ou instituição</label>
												<input className="form-control" value={nomebanco} onChange={(event) => setBanco(event.target.value)} placeholder="Ex.: Banco do Brasil" required />
											</div>
											<div className="col-md-6">
												<label className="form-label">Tipo de conta</label>
												<select className="form-select" value={tipo} onChange={(event) => setTipo(Number(event.target.value))}>
													<option value={1}>Conta corrente</option>
													<option value={2}>Conta poupança</option>
													<option value={3}>Dinheiro Físico</option>
													<option value={4}>Conta de investimento</option>
												</select>
											</div>
											<div className="col-md-6">
												<label className="form-label">{editingAccountId ? 'Saldo (R$)' : 'Saldo inicial (R$)'}</label>
												<input className="form-control" type="number" step="0.01" value={saldo} onChange={(event) => setSaldo(event.target.value)} placeholder="0,00" />
											</div>
											<div className="col-md-6">
												<label className="form-label">Chave PIX</label>
												<input className="form-control" type="string" value={pix} onChange={(event) => setPix(event.target.value)} placeholder="CPF,Telefone,E-mail.." />
											</div>
												<div className="col-12">
												<label className="form-label">Observação</label>
												<input className="form-control" value={observacao} onChange={(event) => setObservacao(event.target.value)} placeholder="Ex.: Observação da conta"/>
											</div>
										</div>
									</div>
									<div className="modal-footer">
										<button type="button" className="btn btn-outline-danger me-auto" onClick={() => ResetForm() }>Cancelar</button>
										<button type="submit" className="btn btn-primary">{editingAccountId ? 'Salvar alterações' : 'Adicionar conta'}</button>
									</div>
								</form>
							</section>
						</div>
					</div>
				)}
				<section className="mt-4">
					<div className="d-flex align-items-center justify-content-between mb-3">
						<h2 className="h5 mb-0 text-dark">
							{mostrarInativas ? 'Contas inativas' : 'Suas contas'}
						</h2>
					</div>
					{contasFiltradas.length === 0 ? (
						<div className="card border border-2 border-dashed shadow-sm">
							<div className="card-body py-5 px-3 text-center">
								<div className="display-6 text-primary mb-2" aria-hidden="true">
									<i className="bi bi-bank" />
								</div>
								<p className="fw-semibold mb-1">
									{mostrarInativas
										? 'Nenhuma conta inativa'
										: 'Nenhuma conta cadastrada'}
								</p>
								<p className="text-secondary small mb-0">
									{mostrarInativas
										? 'Você não possui contas inativas.'
										: 'Cadastre sua primeira conta para começar.'}
								</p>
								<p className="text-secondary small mb-0">Preencha o formulário acima para adicionar sua primeira conta.</p>
							</div>
						</div>
					) : (
						<div className="row g-3">
							{contasFiltradas.map((account) => (
								<div className="col-12 col-md-6 col-xl-4" key={account.id}>
									<article className="card h-100 border-0 shadow-sm">
										<div className="card-body p-4">
											<div className="d-flex align-items-start justify-content-between gap-3 mb-3">
												<div>
													<h3 className="h6 mb-1 text-dark">{account.nome}</h3>
													<span className="text-secondary small">{TipoContaDescricao[account.tipo]}</span>
												</div>
												<div className="d-flex align-items-center gap-2">
												<span className={`badge rounded-pill px-3 py-2 ${
													account.ativo
														? 'bg-success bg-opacity-10 text-success'
														: 'bg-danger bg-opacity-10 text-danger'
													}`}>
													<i className={`bi ${
														account.ativo ? 'bi-check-circle' : 'bi-x-circle'
													} me-1`} />
													{account.ativo ? 'Ativa' : 'Inativa'}
												</span>
												<div className="dropdown">
													<button
														className="btn btn-light btn-sm"
														type="button"
														aria-expanded="false"
														aria-label={`Opções para ${account.nome}`}
														onClick={(event) => Dropdown.getOrCreateInstance(event.currentTarget).toggle()}
													>
														<i className="bi bi-three-dots-vertical" aria-hidden="true" />
													</button>
													<ul className="dropdown-menu dropdown-menu-end">
														{account.ativo &&
															(<>
																<li>
																	<button className="dropdown-item" type="button" onClick={() => void HandleEditAccount(account)}>Editar</button>
																</li> 
																<li>
																	<button className="dropdown-item text-danger" type="button" onClick={() => void HandleDeleteAccount(account.id)}>Excluir</button>
																</li>
															</>)
														}
														{!account.ativo 
															&& <li><button className="dropdown-item text-success" type="button" onClick={() => void HandleActivateAccount(account.id)}>Ativar</button></li>
														}
													</ul>
												</div>
											</div>
											</div>
											<div className="border-top pt-3">
											<span className="text-secondary small">
												Saldo atual
											</span>
											<p className="h4 mb-0 mt-1 fw-bold text-dark">
												{formatCurrency(account.saldoatual ?? account.saldo)}
											</p>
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