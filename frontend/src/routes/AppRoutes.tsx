import { Navigate, Route, Routes } from "react-router-dom";
import Auth from '../features/auth/pages/LoginPage';
import Home from '../features/home/pages/HomePage';
import type { ReactNode } from "react";
import Register from "../features/auth/pages/RegisterPage";
import BankPage from "../features/bank/pages/BankPage";
import CategoriaPage from "../features/categoria/pages/CategoriaPage";
import TransacaoPage from "../features/transaction/pages/TransactionPage";

interface ProtectedRouteProps{
    children : ReactNode;
}

const ProtectedRoute = ({ children } : ProtectedRouteProps) => {
    const token = localStorage.getItem('AuthToken');
    return token ? children : <Navigate to="/auth" replace/>;
};

function AppRoutes() {
    return (
        <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/bank" element={<ProtectedRoute><BankPage /></ProtectedRoute>} />
            <Route path="/categoria" element={<ProtectedRoute><CategoriaPage /></ProtectedRoute>} />
            <Route path="/transaction" element={<ProtectedRoute><TransacaoPage /></ProtectedRoute>} />
        </Routes>
    );
};

export default AppRoutes;