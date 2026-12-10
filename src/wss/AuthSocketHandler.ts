import { wssEvent } from "../model/webSocketUrl";
import { loginFailed, loginSuccess, logout, registerFailed, registerSuccess, reLoginFailed, reLoginSuccess } from "../store/authSlice";
import type { AppDispatch } from "../store/store";
import { chatSocket } from "./ChatWebSocket";

export function AuthSocketHandler(dispatch: AppDispatch) {
    const offs = [
        chatSocket.on(wssEvent.LOGIN, (msg) => {
            if (msg.status === "success") {
                dispatch(loginSuccess(msg.data.RE_LOGIN_CODE));
            } else {
                dispatch(loginFailed(String("Tài khoản hoặc mật khẩu không chính xác.")));
            }
        }),

        chatSocket.on(wssEvent.LOGOUT, (msg) => {
        }),

        chatSocket.on(wssEvent.REGISTER, (msg) => {
            if (msg.status === "success") {
                dispatch(registerSuccess());
            } else {
                dispatch(registerFailed(String("Tài khoản đã tồn tại.")));
            }
        }),

        chatSocket.on(wssEvent.RE_LOGIN, (msg) => {
            if (msg.status === "success") {
                dispatch(reLoginSuccess(msg.data.RE_LOGIN_CODE));
            } else {
                dispatch(reLoginFailed(String(msg.mes)));
            }
        })
    ];
    return () => offs.forEach((off) => off());
}