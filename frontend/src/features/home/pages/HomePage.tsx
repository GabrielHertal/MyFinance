import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import * as bootstrap from "bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css";
import Auth from "../../auth/pages/LoginPage";
import { _homeservice } from "../services/HomeService";
import { clearAuthSession } from "../../token/service/TokenFunctions";
import BankPage from "../../bank/pages/BankPage";
import { _tokenService } from "../../token/service/TokenService";
import CategoriaPage from "../../categoria/pages/CategoriaPage";
import TransacaoPage from "../../transaction/pages/TransactionPage";

export default function Home () {
    const navigate = useNavigate();
    const [content, setContent] = useState<ReactNode>(<h1>Bem-vindo à página inicial!</h1>);
    const [activePath, setActivePath] = useState("/home");
    const [UserName, setUserName] = useState<string | null>(null);
    const [Userid, setUserId] = useState<string | null>(null);
    const token = localStorage.getItem('AuthToken');
    const userId = localStorage.getItem('UserId');

    async function HandleLogout(){
        if(!confirm("Deseja realmente sair?")) return;
        try{
            if (Userid) {
                await _tokenService.Revoke(Userid);
            }
        }
        catch(error){
            console.error("Não foi possível revogar a sessão no servidor:", error);
        }
        finally{
            clearAuthSession();
            navigate("/auth");
        }
    }
    useEffect(() => {
        let ativo = true;
        async function carregarNome() {
            try {
            if (!token || !userId)
            {
                navigate('/auth');
                return;
            }
            const nome = await _homeservice.GetUserName({ userId, token });
            if (ativo) {
                setUserName(nome.data.nome);
                setUserId(userId);
            }
            } catch {
            if (ativo) {
                navigate("/auth");
            }
            }
        }
        void carregarNome();
        return () => {
            ativo = false;
        };
    }, [navigate, token, userId]);

    const HandleNavigation = (path: string) => {
        setActivePath(path);
        switch (path) {
            case "/home":
                setContent(<h1>Bem-vindo à página inicial!</h1>);
                break;
            case "/auth":
                setContent(<Auth />);
                break;
            case "/bank":
                setContent(<BankPage />);
                break;
            case "/categoria":
                setContent(<CategoriaPage />);
                break;
            case "/transaction":
                setContent(<TransacaoPage />);
                break;
        }
        const mobileMenu = document.getElementById("mobileMenu");
        if (mobileMenu) {
            bootstrap.Offcanvas.getOrCreateInstance(mobileMenu).hide();
        }
    };
    const navLinkClass = (path: string) =>
        `nav-link rounded-3 px-3 ${activePath === path ? "active text-white" : "text-white-50"}`;
    return (
        <div className="container-fluid p-0 bg-light">
            <header className="d-md-none sticky-top d-flex align-items-center justify-content-between px-3 py-2 bg-dark text-white">
                <div className="d-flex align-items-center" onClick={() => HandleNavigation("/home")}>
                    <i className="bi bi-wallet2 fs-4 me-2"></i>
                    <span className="fw-semibold">My Finance</span>
                </div>
                <button type="button"
                        className="btn btn-outline-light"
                        data-bs-toggle="offcanvas"
                        data-bs-target="#mobileMenu"
                        aria-controls="mobileMenu"
                        aria-label="Abrir menu"
                >
                    <i className="bi bi-list fs-4"></i>
                </button>
            </header>
            <div className="offcanvas offcanvas-start text-bg-dark" tabIndex={-1} id="mobileMenu" aria-labelledby="mobileMenuLabel">
                <div className="offcanvas-header border-bottom border-secondary">
                    <h5 className="offcanvas-title d-flex align-items-center" id="mobileMenuLabel">
                        <i className="bi bi-wallet2 fs-4 me-2"></i>
                        My Finance
                    </h5>
                    <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Fechar"></button>
                </div>
                <div className="offcanvas-body d-flex flex-column">
                    <ul className="nav nav-pills flex-column gap-2 w-100">
                        <li className="nav-item">
                            <a href="#" data-bs-dismiss="offcanvas" className={navLinkClass("/home")} onClick={(event) => { event.preventDefault(); HandleNavigation("/home"); }}>
                                <i className="bi bi-house fs-5"></i><span className="ms-2">Visão Geral</span>
                            </a>
                        </li>
                        <li className="nav-item">
                            <a href="#" data-bs-dismiss="offcanvas" className={navLinkClass("/transaction")} onClick={(event) => { event.preventDefault(); HandleNavigation("/transaction"); }}>
                                <i className="bi bi-currency-exchange fs-5"></i><span className="ms-2">Transações</span>
                            </a>
                        </li>
                        <li className="nav-item">
                            <a href="#" data-bs-dismiss="offcanvas" className={navLinkClass("/bank")} onClick={(event) => { event.preventDefault(); HandleNavigation("/bank"); }}>
                                <i className="bi bi-bank2 fs-5"></i><span className="ms-2">Contas Bancárias</span>
                            </a>
                        </li>
                        <li className="nav-item">
                            <a href="#" data-bs-dismiss="offcanvas" className={navLinkClass("/categoria")} onClick={(event) => { event.preventDefault(); HandleNavigation("/categoria"); }}>
                                <i className="bi bi-tag fs-5"></i><span className="ms-2">Categorias</span>
                            </a>
                        </li>
                    </ul>
                    <hr className="border-secondary" />
                    <div className="mt-auto d-flex align-items-center justify-content-between">
                        <span className="text-truncate pe-2"><i className="bi bi-person-circle me-2"></i>{UserName}</span>
                        <button type="button" className="btn btn-outline-light btn-sm" onClick={HandleLogout} aria-label="Sair">
                            <i className="bi bi-box-arrow-right me-2"></i>Sair
                        </button>
                    </div>
                </div>
            </div>
            <div className="row g-0">
                <aside className="col-md-3 col-xl-2 px-sm-2 px-0 bg-dark shadow d-none d-md-block">
                    <div className="d-flex flex-column align-items-center align-items-sm-start px-3 pt-4 text-white min-vh-100">
                        <a href="#" className="d-flex align-items-center pb-4 mb-md-0 me-md-auto text-white text-decoration-none" onClick={(event) => { event.preventDefault(); HandleNavigation("/home"); }}>
                            <i className="bi bi-wallet2 fs-4 me-2"></i>
                            <span className="fs-5 fw-semibold d-none d-sm-inline">My Finance</span>
                        </a>
                        <ul className="nav nav-pills flex-column gap-2 mb-auto w-100 align-items-center align-items-sm-start" id="menu">
                            <li className="nav-item w-100">
                                <a href="#" className={navLinkClass("/home")} onClick={(event) => { event.preventDefault(); HandleNavigation("/home"); }}>
                                    <i className="fs-5 bi-house"></i> <span className="ms-2 d-none d-sm-inline">Visão Geral</span>
                                </a>
                            </li>
                            <li className="w-100">
                                <a href="#" className={navLinkClass("/transaction")} onClick={(event) => { event.preventDefault(); HandleNavigation("/transaction"); }}>
                                    <i className="fs-5 bi bi-currency-exchange"></i> <span className="ms-2 d-none d-sm-inline">Transações</span>
                                </a>
                            </li>
                            <li className="w-100">
                                <a href="#" className={navLinkClass("/bank")} onClick={(event) => { event.preventDefault(); HandleNavigation("/bank"); }}>
                                    <i className="fs-5 bi bi-bank2"></i> <span className="ms-2 d-none d-sm-inline">Contas Bancárias</span>
                                </a>
                            </li>
                            <li className="w-100">
                                <a href="#" className={navLinkClass("/categoria")} onClick={(event) => { event.preventDefault(); HandleNavigation("/categoria"); }}>
                                    <i className="fs-5 bi bi-tag"></i> <span className="ms-2 d-none d-sm-inline">Categorias</span>
                                </a>
                            </li>
                        </ul>
                        <hr className="w-100 border-secondary" />
                        <div className="pb-4 w-100">
                            <div className="d-flex align-items-center text-white mb-2 px-2">
                                <i className="bi bi-person-circle fs-4"></i>
                                <span className="d-none d-sm-inline mx-2 text-truncate">{UserName}</span>
                            </div>
                            <button type="button" className="btn btn-outline-light btn-sm w-100" onClick={() => void HandleLogout()}>
                                <i className="bi bi-box-arrow-right me-2"></i>
                                Sair
                            </button>
                        </div>
                    </div>
                </aside>
                <main className="col-12 col-md-9 col-xl-10 py-3 py-md-4 px-3 px-md-4 min-vh-100">
                    {content}
                </main>
            </div>
        </div>
    );
}