import './App.css';

import { Routes, Route, Navigate } from 'react-router';

import Chat from './layout/Chat';
import { Toaster } from "sonner";
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import { ROUTES } from './routes/route';
import ProtectedRoute from './components/auth/ProctedRoute';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from './store/store';
import { useEffect } from 'react';
import { resetStatus } from './store/authSlice';
import { resetStatusChat } from './store/chatSlice';
import { chatSocket } from './wss/ChatWebSocket';

function App() {
    const dispatch = useDispatch();
    const { wsStatus } = useSelector((s: RootState) => s.chat)
    useEffect(() => {
        let reconnectTimer: ReturnType<typeof setTimeout>;

        if (wsStatus === "disconnected" || wsStatus === "error") {
            dispatch(resetStatus());
            dispatch(resetStatusChat());

            reconnectTimer = setTimeout(() => {
                chatSocket.connect();
            }, 15000);
        }

        return () => {
            if (reconnectTimer) {
                clearTimeout(reconnectTimer);
            }
        };
    }, [wsStatus, dispatch]);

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