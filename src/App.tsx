import './App.css';

import { Routes, Route, Navigate } from 'react-router';

import Chat from './layout/Chat';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from './store/store';
import { ChatSocketHandle } from './wss/ChatSocketHandle';
import { AuthSocketHandler } from './wss/AuthSocketHandler';
import { Toaster } from "sonner";
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import { ROUTES } from './routes/route';

function App() {
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        const cleanSocket = ChatSocketHandle(dispatch);
        const authSocket = AuthSocketHandler(dispatch);

        return () => {
            cleanSocket();
            authSocket();
        }
    }, [dispatch])
    return (
        <div id="app-container">
            <Toaster position="top-right" richColors />
            <Routes>
                <Route path={ROUTES.CHAT} element={<Chat />} />
                <Route path={ROUTES.LOGIN} element={<LoginForm />} />

                <Route path={ROUTES.REGISTER} element={<RegisterForm />} />

            </Routes>
        </div>
    );
}

export default App;