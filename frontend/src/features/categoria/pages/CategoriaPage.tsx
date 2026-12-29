import { useEffect, useState, type FormEvent } from "react";
import { Dropdown } from "bootstrap";
import type { CategoriaRequest, CategoriaResponse, CategoriaUpdateRequest} from "../types/CategoriaType";
import { useNavigate } from "react-router-dom";
import { _categoriaservice } from "../services/CategoriaService";

export default function CategoriaPage() {
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [statusFiltro, setStatusFiltro] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategoriaId, setEditing] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("")
  const [tipo, setTipo] = useState(1);
	const token = localStorage.getItem("AuthToken");
	const userId = localStorage.getItem("UserId")
  const navigate = useNavigate();
  const categoriasFiltradas = categorias.filter((categoria) =>
    statusFiltro === true ? categoria.ativo : !categoria.ativo
  );
  function ResetForm(){
    setIsModalOpen(false);
    setNome('');
    setTipo(1);
  }
  async function HandleActivateCategoria(categoriaId:string){
    try{
      await _categoriaservice.ActivateCategoria(categoriaId);
      await FetchAccountAsync();
    }
    catch(error){
      console.error(error)
      throw error;
    }
  }
  async function FetchAccountAsync(){
    try{
      if(!userId || !token){
        navigate('/auth')
        return;
      }
      const categorias = await _categoriaservice.GetCategoriasByUser(userId);
      setCategorias(categorias);
    }
    catch(error){
      console.error(error)
      throw error;
    }
  }
  async function HandleEditCategoria(categoria: CategoriaResponse){
    try{
      setEditing(categoria.id)
      setNome(categoria.nome);
      setDescricao(categoria.descricao)
      setTipo(Number(categoria.tipo));
      setIsModalOpen(true);
    }
    catch(error){
      console.error(error)
      throw error
    }
  };
  async function HandleSubmitCategoria(event: FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!userId){
      throw Error("Código de usuário vazio!")
    }
    try{
      if (editingCategoriaId) {
        const requestUpdate: CategoriaUpdateRequest = { 
          id: editingCategoriaId,
          nome: nome,
          descricao: descricao,
          ativo: true,
          tipo: tipo as CategoriaUpdateRequest["tipo"],
          usuarioId: userId
        }
        await _categoriaservice.UpdateCategoria(requestUpdate);
      } else {
        const novaCategoria: CategoriaRequest = {
          nome: nome,
          descricao: descricao,
          tipo: tipo as CategoriaResponse["tipo"],
          ativo: true,
          usuarioId: userId
        };
        await _categoriaservice.CreateCategoria(novaCategoria);
      }
    }
    catch(error){
      console.error(error)
      throw error
    }
    finally{
      await FetchAccountAsync()
      ResetForm();
    }
  };
  async function HandleDeleteCategoria(categoriaId: string){
    try{
      await _categoriaservice.DeleteCategoria(categoriaId);
    }
    catch(error){
      console.error(error)
      throw error;
    }
    finally{
      await FetchAccountAsync();
    }
  };
  useEffect(() =>{
    async function carregar() {
      try
      {
        if(!userId || !token){
          navigate('/auth')
          return;
        }
        const categorias = await _categoriaservice.GetCategoriasByUser(userId);
        setCategorias(categorias);
      }
      catch(error){
        console.error(error)
        throw error;
      }
    }
    void carregar();
  },[navigate, userId,token]);
  return (
    <main className="min-vh-100 py-4 bg-light">
      <div className="container">
        <header className="mb-4 d-flex flex-column flex-sm-row gap-3 align-items-sm-center justify-content-sm-between">
          <div>
            <h1 className="h2 mb-1 text-dark">Categorias</h1>
            <p className="text-secondary mb-0">Organização financeira</p>
          </div>
          <div className="d-flex gap-2">
            <button type="button" onClick={() => { ResetForm(); setIsModalOpen(true); }} className="btn btn-primary text-nowrap">
              Nova categoria
            </button>
          </div>
        </header>

        <div className="mb-3 d-flex gap-2" role="group" aria-label="Filtrar categorias por status">
          <button type="button"
                  onClick={() => setStatusFiltro(true)}
                  className={`btn ${statusFiltro ? "btn-primary" : "btn-outline-secondary"}`}
                  aria-pressed={statusFiltro}
          >
            Ativas ({categorias.filter((categoria) => categoria.ativo).length})
          </button>
          <button type="button"
                  onClick={() => setStatusFiltro(false)}
                  className={`btn ${!statusFiltro ? "btn-primary" : "btn-outline-secondary"}`}
                  aria-pressed={!statusFiltro}
          >
            Inativas ({categorias.filter((categoria) => !categoria.ativo).length})
          </button>
        </div>

        {isModalOpen && (
          <div className="modal fade show d-block" tabIndex={-1} role="presentation" style={{ backgroundColor: "rgba(16, 24, 40, 0.55)" }}>
            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document" onClick={(event) => event.stopPropagation()}>
              <section className="modal-content border-0 shadow" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
                <div className="modal-header">
                  <h2 id="category-modal-title" className="modal-title fs-5 w-100 text-center">
                    {editingCategoriaId ? "Editar categoria" : "Nova categoria"}
                  </h2>
                  <button type="button" onClick={ResetForm} className="btn-close" aria-label="Fechar modal" />
                </div>
                <form onSubmit={HandleSubmitCategoria}>
                  <div className="modal-body">
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label" htmlFor="category-name">Nome</label>
                        <input id="category-name" autoFocus value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: Alimentação" className="form-control" />
                      </div>
                      <div className="col-12">
                        <label className="form-label" htmlFor="category-description">Descrição</label>
                        <input id="category-description" value={descricao} onChange={(event) => setDescricao(event.target.value)} placeholder="Ex.: Gastos com alimentação" className="form-control" />
                      </div>
                      <fieldset className="col-12">
                        <legend className="form-label">Tipo</legend>
                        <div className="row g-2">
                          <div className="col-6">
                            <button type="button" onClick={() => setTipo(1)} className={`btn w-100 ${tipo === 1 ? "btn-danger" : "btn-outline-secondary"}`}>Despesa</button>
                          </div>
                          <div className="col-6">
                            <button type="button" onClick={() => setTipo(2)} className={`btn w-100 ${tipo === 2 ? "btn-success" : "btn-outline-secondary"}`}>Receita</button>
                          </div>
                        </div>
                      </fieldset>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" onClick={ResetForm} className="btn btn-outline-danger me-auto">Cancelar</button>
                    <button type="submit" className="btn btn-primary">{editingCategoriaId ? "Salvar alterações" : "Criar categoria"}</button>
                  </div>
                </form>
              </section>
            </div>
          </div>
        )}

        <section className="mt-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 mb-0 text-dark">
              {statusFiltro ? "Suas categorias" : "Categorias inativas"}
            </h2>
          </div>

          {categoriasFiltradas.length === 0 ? (
            <div className="card border border-2 border-dashed shadow-sm">
              <div className="card-body py-5 px-3 text-center">
                <div className="display-6 text-primary mb-2" aria-hidden="true">
                  <i className="bi bi-tags" />
                </div>
                <p className="fw-semibold mb-1">
                  Nenhuma categoria {statusFiltro ? "ativa" : "inativa"}
                </p>
                <p className="text-secondary small mb-0">
                  {statusFiltro ? "Cadastre sua primeira categoria para começar." : "Você não possui categorias inativas."}
                </p>
              </div>
            </div>
          ) : (
            <div className="row g-3">
              {categoriasFiltradas.map((categoria) => {
                const isReceita = categoria.tipo === 2;
                const color = isReceita ? "success" : "danger";
                return (
                  <div key={categoria.id} className="col-12 col-md-6 col-xl-4">
                    <article className="card h-100 border-0 shadow-sm">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                          <div>
                            <h3 className="h6 mb-1 text-dark">{categoria.nome}</h3>
                            <span className="text-secondary small">{isReceita ? "Receita" : "Despesa"}</span>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <div className={`d-flex align-items-center justify-content-center rounded-3 bg-${color} bg-opacity-10 text-${color}`} style={{ width: 40, height: 40 }}>
                              <i className={`bi ${isReceita ? "bi-graph-up-arrow" : "bi-graph-down-arrow"}`} />
                            </div>
                            <div className="dropdown">
                              <button type="button"
                                      className="btn btn-light btn-sm"
                                      aria-expanded="false"
                                      aria-label={`Opções de ${categoria.nome}`}
                                      onClick={(event) => Dropdown.getOrCreateInstance(event.currentTarget).toggle()}
                              >
                                <i className="bi bi-three-dots-vertical" />
                              </button>
                              <ul className="dropdown-menu dropdown-menu-end">
                                {statusFiltro ? (
                                  <>
                                    <li>
                                      <button type="button" className="dropdown-item" onClick={() => HandleEditCategoria(categoria)}>Editar</button>
                                    </li>
                                    <li>
                                      <button type="button" className="dropdown-item text-danger" onClick={() => HandleDeleteCategoria(categoria.id)}>Excluir</button>
                                    </li>
                                  </>
                                ) : (
                                  <li>
                                    <button type="button" className="dropdown-item text-success" onClick={() => HandleActivateCategoria(categoria.id)}>Ativar</button>
                                  </li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                        <p className="text-secondary small text-truncate mb-3">
                          {categoria.descricao || "Sem descrição"}
                        </p>
                        <div className="border-top pt-3 d-flex align-items-center justify-content-between gap-2">
                          <span className={`badge rounded-pill px-3 py-2 bg-${color}-subtle text-${color}-emphasis`}>
                            <i className={`bi ${isReceita ? "bi-arrow-up-right" : "bi-arrow-down-right"} me-1`} />
                            {isReceita ? "Receita" : "Despesa"}
                          </span>
                          <span className="text-secondary small">
                            {categoria.quantidadeTransacoes}{" "}
                            {categoria.quantidadeTransacoes === 1 ? "transação" : "transações"}
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}