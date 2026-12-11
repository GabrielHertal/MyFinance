import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.css";
import Auth from "../../auth/pages/LoginPage";
import { Revoke } from "../../token/service/TokenService";
import { _homeservice } from "../services/HomeService";
import { clearAuthSession } from "../../token/service/TokenFunctions";

function Home () {
    const navigate = useNavigate();
    const [content, setContent] = useState<ReactNode>();
    const [UserName, setUserName] = useState<string | null>(null);

    async function HandleLogout(){
        if(!confirm("Deseja realmente sair?")) return;
        try{
            await Revoke();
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
        const FetchUserName = async () => {
            try
            {
                const token = localStorage.getItem('AuthToken');
                const userId = localStorage.getItem('UserId');
                if(!token || !userId)
                {
                    navigate('/auth');
                    return;
                }
                const response = await _homeservice.GetUserName({userId: userId, token: token});
                setUserName(response.data.nome);
            }
            catch(error)
            {
                localStorage.removeItem('AuthToken');
                console.error("Erro ao validar Token:", error);
                navigate('/auth');
            }
        };
        FetchUserName();
        const HandleSetUserNameLoggedIn = () => {
            FetchUserName();
        };
        window.addEventListener('SetUserNameLoggedIn', HandleSetUserNameLoggedIn);
    }, [navigate]);
    const HandleNavigation = (path: string) => {
        switch (path) {
            case "/":
                setContent(<h1>Bem-vindo à página inicial!</h1>);
                break;
            case "/auth":
                setContent(<Auth />);
                break;
        }
    };
    return (
        <div className="container-fluid">
            <div className="row flex-nowrap">
                <div className="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark">
                    <div className="d-flex flex-column align-items-center align-items-sm-start px-3 pt-2 text-white min-vh-100">
                        <a href="#" className="d-flex align-items-center pb-3 mb-md-0 me-md-auto text-white text-decoration-none">
                            <span className="fs-5 d-none d-sm-inline">My Finance</span>
                        </a>
                        <ul className="nav nav-pills flex-column mb-sm-auto mb-0 align-items-center align-items-sm-center" id="menu">
                            <li className="nav-item">
                                <a href="#" className="nav-link align-middle px-0" onClick={() => HandleNavigation("/")}>
                                    <i className="fs-4 bi-house"></i> <span className="ms-1 d-none d-sm-inline">Home</span>
                                </a>
                            </li>
                            <li>
                                <a href="#" className="nav-link px-0 align-middle" onClick={() => HandleNavigation("/tarefas")}>
                                    <i className="fs-4 bi-table"></i> <span className="ms-1 d-none d-sm-inline">Tarefas</span>
                                </a>
                            </li>
                            <li>
                                <a href="#" className="nav-link px-0 align-middle" onClick={() => HandleNavigation("/users")}>
                                    <i className="fs-4 bi-speedometer2"></i> <span className="ms-1 d-none d-sm-inline">Usuários</span>
                                </a>
                            </li>
                            <li>
                                <a href="#" className="nav-link px-0 align-middle" onClick={() => HandleNavigation("/quadros")}>
                                    <i className="fs-4 bi-speedometer2"></i> <span className="ms-1 d-none d-sm-inline">Quadros</span>
                                </a>
                            </li>
                        </ul>
                        <hr />
                        <div className="dropdown pb-4">
                            <a href="#" className="d-flex align-items-center text-white text-decoration-none dropdown-toggle" id="dropdownUser1" data-bs-toggle="dropdown" aria-expanded="false">
                                <span className="d-none d-sm-inline mx-1">{UserName}</span>
                            </a>
                            <ul className="dropdown-menu dropdown-menu-dark text-small shadow">
                                <li><button type="button" className="dropdown-item" onClick={HandleLogout}>Sair</button></li>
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
export default Home;