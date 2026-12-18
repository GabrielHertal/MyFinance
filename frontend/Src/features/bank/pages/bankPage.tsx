import { useState, type FormEvent } from 'react';

type BankAccount = {
	id: number;
	bank: string;
	owner: string;
	type: string;
	agency: string;
	number: string;
	balance: number;
};

const inputStyle = {
	width: '100%',
	boxSizing: 'border-box' as const,
	padding: '11px 12px',
	border: '1px solid #d8dee8',
	borderRadius: 8,
	fontSize: 14,
	color: '#202938',
	background: '#fff',
};

const labelStyle = {
	display: 'block',
	marginBottom: 7,
	color: '#344054',
	fontSize: 13,
	fontWeight: 600 as const,
};

export default function BankPage() {
	const [accounts, setAccounts] = useState<BankAccount[]>([]);
	const [bank, setBank] = useState('');
	const [owner, setOwner] = useState('');
	const [type, setType] = useState('Conta corrente');
	const [agency, setAgency] = useState('');
	const [number, setNumber] = useState('');
	const [balance, setBalance] = useState('');

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setAccounts((current) => [
			...current,
			{
				id: Date.now(),
				bank: bank.trim(),
				owner: owner.trim(),
				type,
				agency: agency.trim(),
				number: number.trim(),
				balance: Number(balance.replace(',', '.')) || 0,
			},
		]);
		setBank('');
		setOwner('');
		setType('Conta corrente');
		setAgency('');
		setNumber('');
		setBalance('');
	};

	const formatCurrency = (value: number) =>
		new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

	return (
		<main style={{ minHeight: '100vh', padding: '36px 24px', background: '#f5f7fb', color: '#202938', fontFamily: 'Arial, sans-serif' }}>
			<div style={{ width: '100%', maxWidth: 1040, margin: '0 auto' }}>
				<header style={{ marginBottom: 28 }}>
					<p style={{ margin: '0 0 8px', color: '#65728a', fontSize: 14 }}>FINANÇAS / CONTAS</p>
					<h1 style={{ margin: 0, fontSize: 30, letterSpacing: '-0.5px' }}>Contas bancárias</h1>
					<p style={{ margin: '9px 0 0', color: '#667085', fontSize: 15 }}>
						Cadastre e organize as contas usadas no seu controle financeiro.
					</p>
				</header>

				<section style={{ padding: 24, border: '1px solid #e5e9f0', borderRadius: 12, background: '#fff', boxShadow: '0 2px 8px rgba(16, 24, 40, 0.04)' }}>
					<h2 style={{ margin: '0 0 20px', fontSize: 18 }}>Cadastrar conta</h2>
					<form onSubmit={handleSubmit}>
						<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 18 }}>
							<label>
								<span style={labelStyle}>Banco ou instituição</span>
								<input style={inputStyle} value={bank} onChange={(event) => setBank(event.target.value)} placeholder="Ex.: Banco do Brasil" required />
							</label>
							<label>
								<span style={labelStyle}>Titular da conta</span>
								<input style={inputStyle} value={owner} onChange={(event) => setOwner(event.target.value)} placeholder="Nome do titular" required />
							</label>
							<label>
								<span style={labelStyle}>Tipo de conta</span>
								<select style={inputStyle} value={type} onChange={(event) => setType(event.target.value)}>
									<option>Conta corrente</option>
									<option>Conta poupança</option>
									<option>Conta de pagamento</option>
									<option>Conta investimento</option>
								</select>
							</label>
							<label>
								<span style={labelStyle}>Agência</span>
								<input style={inputStyle} value={agency} onChange={(event) => setAgency(event.target.value)} placeholder="0001" required />
							</label>
							<label>
								<span style={labelStyle}>Número da conta</span>
								<input style={inputStyle} value={number} onChange={(event) => setNumber(event.target.value)} placeholder="00000-0" required />
							</label>
							<label>
								<span style={labelStyle}>Saldo inicial (R$)</span>
								<input style={inputStyle} type="number" step="0.01" value={balance} onChange={(event) => setBalance(event.target.value)} placeholder="0,00" />
							</label>
						</div>
						<div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
							<button type="submit" style={{ padding: '11px 18px', border: 0, borderRadius: 8, background: '#2563eb', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
								Adicionar conta
							</button>
						</div>
					</form>
				</section>

				<section style={{ marginTop: 28 }}>
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
						<h2 style={{ margin: 0, fontSize: 19 }}>Suas contas</h2>
						<span style={{ color: '#667085', fontSize: 13 }}>{accounts.length} {accounts.length === 1 ? 'conta cadastrada' : 'contas cadastradas'}</span>
					</div>
					{accounts.length === 0 ? (
						<div style={{ padding: '34px 20px', border: '1px dashed #cbd3df', borderRadius: 12, background: '#fff', textAlign: 'center' }}>
							<p style={{ margin: '0 0 6px', fontWeight: 600 }}>Nenhuma conta cadastrada</p>
							<p style={{ margin: 0, color: '#667085', fontSize: 14 }}>Preencha o formulário acima para adicionar sua primeira conta.</p>
						</div>
					) : (
						<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
							{accounts.map((account) => (
								<article key={account.id} style={{ padding: 20, border: '1px solid #e5e9f0', borderRadius: 12, background: '#fff' }}>
									<div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
										<div>
											<h3 style={{ margin: '0 0 5px', fontSize: 16 }}>{account.bank}</h3>
											<span style={{ color: '#667085', fontSize: 13 }}>{account.type}</span>
										</div>
										<span style={{ alignSelf: 'flex-start', padding: '5px 9px', borderRadius: 20, background: '#eff6ff', color: '#2457b2', fontSize: 12 }}>
											Ativa
										</span>
									</div>
									<p style={{ margin: '18px 0 7px', color: '#667085', fontSize: 13 }}>Ag. {account.agency} · Conta {account.number}</p>
									<p style={{ margin: '0 0 14px', color: '#667085', fontSize: 13 }}>Titular: {account.owner}</p>
									<div style={{ paddingTop: 14, borderTop: '1px solid #eef0f4' }}>
										<span style={{ color: '#667085', fontSize: 12 }}>Saldo inicial</span>
										<p style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 700 }}>{formatCurrency(account.balance)}</p>
									</div>
								</article>
							))}
						</div>
					)}
				</section>
			</div>
		</main>
	);
}
