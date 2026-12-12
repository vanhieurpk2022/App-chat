import './App.css';

import { Routes, Route, Navigate } from 'react-router';

import Chat from './layout/Chat';
import { Toaster } from "sonner";
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import { ROUTES } from './routes/route';
import ProtectedRoute from './components/auth/ProctedRoute';
import { useDispatch, useSelector } from 'react-redux';
import { type RootState } from './store/store';
import { useEffect } from 'react';
import { resetStatus } from './store/authSlice';
import { resetStatusChat } from './store/chatSlice';
import { chatSocket } from './wss/ChatWebSocket';
import { useReLoginSpinner } from './hook/useReLoginSpinner';

function App() {
    const dispatch = useDispatch();
    const isReLogging = useReLoginSpinner();
    const { wsStatus } = useSelector((s: RootState) => s.chat)

    useEffect(() => {
        if (wsStatus !== "disconnected" && wsStatus !== "error") return;

        dispatch(resetStatus());
        dispatch(resetStatusChat());

        const reconnectTimer = setTimeout(() => {
            chatSocket.connect().catch((e) => console.error("Kết nối lại thất bại:", e));
        }, 15000);

        return () => clearTimeout(reconnectTimer);
    }, [wsStatus, dispatch]);

    if (isReLogging) {
        return (
            <div className="vh-100 d-flex flex-column justify-content-center align-items-center">
                <div className="spinner-border text-primary" role="status" />
                <div className="mt-3">Đang đăng nhập lại...</div>
            </div>
        );
    }

    return (
        <div id="app-container">
            <Toaster position="top-right" richColors />
            <Routes>
                <Route path="/" element={<Navigate to={ROUTES.CHAT} replace />} />
                <Route element={<ProtectedRoute />} >
                    <Route path={ROUTES.CHAT} element={<Chat />} />
                </Route>

                <Route path={ROUTES.LOGIN} element={<LoginForm />} />
                <Route path={ROUTES.REGISTER} element={<RegisterForm />} />
                <Route path="*" element={<Navigate to={ROUTES.CHAT} replace />} />
            </Routes>
        </div>
    );
}

export default App;