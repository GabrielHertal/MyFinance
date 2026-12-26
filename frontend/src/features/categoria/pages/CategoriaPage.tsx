import { useEffect, useState, type FormEvent } from "react";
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
      console.table(categorias)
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
    FetchAccountAsync();
  },[navigate]);
  return (
    <main className="min-vh-100 bg-light text-dark py-4 py-lg-5">
      <div className="container">
        <header className="mb-4 d-flex flex-column flex-sm-row gap-3 align-items-sm-center justify-content-sm-between">
          <div>
            <h1 className="h2 fw-bold mb-0">Categorias</h1>
            <p className="mb-1 small fw-medium text-secondary">Organização financeira</p>
          </div>
          <div className="d-flex gap-2">
            <button type="button" onClick={() => {ResetForm(); setIsModalOpen(true); }} className="btn btn-primary text-nowrap">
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
            Ativos ({categorias.filter((categoria) => categoria.ativo).length})
          </button>
          <button type="button"
                  onClick={() => setStatusFiltro(false)}
                  className={`btn ${!statusFiltro ? "btn-primary" : "btn-outline-secondary"}`}
                  aria-pressed={!statusFiltro}
          >
            Inativos ({categorias.filter((categoria) => !categoria.ativo).length})
          </button>
        </div>
        {categoriasFiltradas.length === 0 ? (
          <section className="rounded-3 border border-2 border-dashed bg-white px-4 py-5 text-center">
            <div className="mx-auto mb-3 rounded-circle bg-light" style={{ width: 48, height: 48 }} />
            <h2 className="h5 fw-semibold">Nenhuma categoria {statusFiltro ? "ativa" : "inativa"} encontrada</h2>
            <p className="mb-0 small text-secondary">
              {statusFiltro ? "Crie novas categorias." : "Não há categorias inativas."}
            </p>
          </section>
        ) : (
          <section className="row g-4">
          {categoriasFiltradas.map((categoria) => {
            const isReceita = categoria.tipo === 2;
            const color = isReceita ? "success" : "danger";
            return (
              <div key={categoria.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                <article className="card category-card h-100 border-0 rounded-4 shadow-sm">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between mb-4">
                      <div className={`d-flex align-items-center justify-content-center rounded-4 bg-${color} bg-opacity-10 text-${color}`} style={{ width: 52, height: 52 }}>
                        <i className={`bi ${isReceita
                                    ? "bi-graph-up-arrow"
                                    : "bi-graph-down-arrow"} fs-3`}
                        />
                      </div>
                      <div className="dropdown">
                        <button type="button"
                                className="btn btn-light rounded-circle border-0"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                                aria-label={`Opções de ${categoria.nome}`}
                        > 
                          <i className="bi bi-three-dots-vertical text-secondary" />
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 p-2">
                          {statusFiltro ? (
                            <>
                              <li>
                                <button
                                  type="button"
                                  className="dropdown-item rounded-2 py-2"
                                  onClick={() => HandleEditCategoria(categoria)}
                                >
                                  <i className="bi bi-pencil-square me-2 text-primary" />
                                  Editar
                                </button>
                              </li>
                              <li>
                                <hr className="dropdown-divider" />
                              </li>
                              <li>
                                <button type="button"
                                        className="dropdown-item rounded-2 py-2 text-danger"
                                        onClick={() => HandleDeleteCategoria(categoria.id)}
                                >
                                  <i className="bi bi-trash3 me-2" />
                                  Excluir
                                </button>
                              </li>
                            </>
                          ) : (
                            <li>
                              <button type="button"
                                      className="dropdown-item rounded-2 py-2 text-success"
                                      onClick={() => HandleActivateCategoria(categoria.id)}
                              >
                                <i className="bi bi-check-circle me-2" />
                                Ativar
                              </button>
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                    <div className="mb-4">
                      <h2 className="h5 fw-bold text-dark mb-2 text-truncate">
                        {categoria.nome}
                      </h2>
                      <p className="text-seconday small mb-0 text-truncate">
                        {categoria.descricao || "Sem descrição"}
                      </p>
                    </div>
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 border-top pt-3">
                      <span
                        className={`badge rounded-pill px-3 py-2 bg-${color}-subtle text-${color}-emphasis fw-semibold d-inline-flex align-items-center gap-1`}
                      >
                        <i
                          className={`bi ${
                            isReceita ? "bi-arrow-up-right" : "bi-arrow-down-right"
                          } lh-1`}
                        />
                        {isReceita ? "Receita" : "Despesa"}
                      </span>
                      <div className="d-flex align-items-center gap-2 text-secondary small">
                      <i className="bi bi-arrow-left-right lh-1" />
                      <span>
                        {categoria.quantidadeTransacoes}{" "}
                        {categoria.quantidadeTransacoes === 1
                          ? "transação"
                          : "transações"}
                      </span>
                    </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </section>
        )}
      </div>
      {isModalOpen && (
        <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="category-modal-title" tabIndex={-1} style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <form onSubmit={HandleSubmitCategoria} className="modal-content border-0 shadow">
              <div className="modal-header">
                <h2 id="category-modal-title" className="modal-title fs-5 fw-bold">{editingCategoriaId ? "Editar categoria" : "Nova categoria"}</h2>
                <button type="button" onClick={ResetForm} className="btn-close" aria-label="Fechar" />
              </div>
              <div className="modal-body">
                <label className="form-label fw-semibold" htmlFor="category-name">Nome</label>
                <input id="category-name" autoFocus value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: Alimentação" className="form-control" />
                <label className="form-label fw-semibold" htmlFor="category-name">Descrição</label>
                <input id="category-name" value={descricao} onChange={(event) => setDescricao(event.target.value)} placeholder="Ex.: Alimentação" className="form-control" />
                <fieldset className="mt-4">
                  <legend className="form-label fw-semibold">Tipo</legend>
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
              <div className="modal-footer">
                <button type="button" onClick={ResetForm} className="btn btn-outline-danger me-auto">Cancelar</button>
                <button type="submit" className="btn btn-primary">{editingCategoriaId ? "Salvar alterações" : "Criar categoria"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}