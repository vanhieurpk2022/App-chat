import './App.css';

import { Routes, Route, Navigate } from 'react-router';

import Chat from './layout/Chat';
import { Toaster } from "sonner";
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import { ROUTES } from './routes/route';
import ProtectedRoute from './components/auth/ProctedRoute';

function App() {
    return (
        <div id="app-container">
            <Toaster position="top-right" richColors />
            <Routes>
                <Route element={<ProtectedRoute />} >
                    <Route path={ROUTES.CHAT} element={<Chat />} />
                </Route>
                <Route path={ROUTES.LOGIN} element={<LoginForm />} />

                <Route path={ROUTES.REGISTER} element={<RegisterForm />} />

            </Routes>
        </div>
    );
}

export default App;