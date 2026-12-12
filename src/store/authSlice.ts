import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { AUTH_KEY, loadSaved } from "../model/LoginSubcribe";

interface AuthState {
    user: string | null;
    reLoginCode: string | null;
    pendingUser: string | null;
    status: "idle" | "loading" | "error" | "reconnecting";
    error: string | null;
    isAuthenticated: boolean;
    isRegisterSuccess: boolean;
    isReLogging: boolean;
}

const saved = loadSaved(AUTH_KEY) ?? {};

const initialState: AuthState = {
    user: saved.user ?? null,
    reLoginCode: saved.reLoginCode ?? null,
    pendingUser: null,
    status: "idle",
    error: null,
    isAuthenticated: false,
    isRegisterSuccess: false,
    isReLogging: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginStarted: (state, action: PayloadAction<string>) => {
            state.pendingUser = action.payload;
            state.status = "loading";
            state.error = null;
        },
        loginSuccess: (state, action: PayloadAction<string>) => {
            state.user = state.pendingUser ?? state.user;
            state.reLoginCode = action.payload;
            state.pendingUser = null;
            state.status = "idle";
            state.error = null;
            state.isAuthenticated = true;
        },
        loginFailed: (state, action: PayloadAction<string>) => {
            state.pendingUser = null;
            state.status = "error";
            state.error = action.payload;
        },
        logout: (state) => {
            state.user = null;
            state.reLoginCode = null;
            state.pendingUser = null;
            state.status = "idle";
            state.error = null;
        },

        reLoginStarted: (state) => {
            state.status = "reconnecting";
            state.error = null;
            state.isReLogging = true;
        },
        // refesh code
        reLoginSuccess: (state, action: PayloadAction<string>) => {
            state.reLoginCode = action.payload;
            state.status = "idle";
            state.error = null;
            state.isAuthenticated = true;
            state.isReLogging = false;
        },
        reLoginFailed: (state) => {
            state.user = null;
            state.reLoginCode = null;
            state.pendingUser = null;
            state.error = null;
            state.isReLogging = false;
        },
        setStatus: (state) => {
            state.error = null;
            state.status = "idle";
        },
        registerStarted: (state) => {
            state.status = "loading";
        }
        ,
        registerSuccess: (state) => {
            state.status = "idle";
            state.isRegisterSuccess = true;
        },
        registerFailed: (state, action: PayloadAction<string>) => {
            state.status = "error";
            state.error = action.payload;
            state.isRegisterSuccess = false;
        },
        resetStatus: (state) => {
            state.status = 'idle';
            state.error = null;

        }, reLoginStopped: (state) => {
            state.isReLogging = false;
        }
    }
});

export const {
    loginStarted,
    loginSuccess,
    loginFailed,
    logout,
    reLoginStarted,
    reLoginSuccess,
    reLoginFailed,
    setStatus,
    registerStarted,
    registerSuccess,
    registerFailed,
    resetStatus, reLoginStopped

} = authSlice.actions;

export default authSlice.reducer;