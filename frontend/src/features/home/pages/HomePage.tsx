import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.css";
import Auth from "../../auth/pages/LoginPage";
import { _homeservice } from "../services/HomeService";
import { clearAuthSession } from "../../token/service/TokenFunctions";
import BankPage from "../../bank/pages/BankPage";
import { _tokenService } from "../../token/service/TokenService";
import CategoriaPage from "../../categoria/pages/CategoriaPage";

export default function Home () {
    const navigate = useNavigate();
    const [content, setContent] = useState<ReactNode>();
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
                navigate("/login");
            }
            }
        }
        void carregarNome();
        return () => {
            ativo = false;
        };
    }, [navigate, token, userId]);
    const HandleNavigation = (path: string) => {
        switch (path) {
            case "/":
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
        }
    };
    return (
        <div className="container-fluid">
            <div className="row flex-nowrap">
                <div className="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark">
                    <div className="d-flex flex-column align-items-center align-items-sm-start px-3 pt-2 text-white min-vh-100">
                        <a href="#" className="d-flex align-items-center pb-3 mb-md-0 me-md-auto text-white text-decoration-none" onClick={() => HandleNavigation("/")}>
                            <span className="fs-5 d-none d-sm-inline" >My Finance</span>
                        </a>
                        <ul className="nav nav-pills flex-column mb-sm-auto mb-0 align-items-center align-items-sm-center" id="menu">
                            <li className="nav-item">
                                <a href="#" className="nav-link align-middle px-0" onClick={() => HandleNavigation("/")}>
                                    <i className="fs-4 bi-house"></i> <span className="ms-1 d-none d-sm-inline">Visão Geral</span>
                                </a>
                            </li>
                            <li>
                                <a href="#" className="nav-link px-0 align-middle" onClick={() => HandleNavigation("/bank")}>
                                    <i className="fs-4 bi bi-bank2"></i> <span className="ms-1 d-none d-sm-inline">Contas Bancárias</span>
                                </a>
                            </li>
                            <li>
                                <a href="#" className="nav-link px-0 align-middle" onClick={() => HandleNavigation("/categoria")}>
                                    <i className="fs-4 bi bi-tag"></i> <span className="ms-1 d-none d-sm-inline">Categorias</span>
                                </a>
                            </li>
                        </ul>
                        <hr />
                        <div className="dropdown pb-4">
                            <a
                                href="#"
                                className="d-flex align-items-center text-white text-decoration-none dropdown-toggle"
                                id="dropdownUser1"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <i className="bi bi-person-circle fs-4"></i>

                                <span className="d-none d-sm-inline mx-2">
                                    {UserName}
                                </span>
                            </a>

                            <ul className="dropdown-menu dropdown-menu-dark shadow">
                                <li className="d-sm-none">
                                    <span className="dropdown-item-text fw-bold">
                                        {UserName}
                                    </span>
                                </li>

                                <li className="d-sm-none">
                                    <hr className="dropdown-divider" />
                                </li>

                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        onClick={HandleLogout}
                                    >
                                        <i className="bi bi-box-arrow-right me-2"></i>
                                        Sair
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="col py-3">
                    {content}
                </div>
            </div>
        </div>
    );
}