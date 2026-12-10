import { removeLocalstorage } from "../model/LoginSubcribe";
import type { Account } from "../model/User";
import { wssEvent } from "../model/webSocketUrl";
import { chatSocket } from "../wss/ChatWebSocket";

export const authService = {
    login: (info: Account) => {
        chatSocket.send(wssEvent.LOGIN, info);
    },
    register: (info: Account) => {
        chatSocket.send(wssEvent.REGISTER, info);
    },
    logout: () => {
        removeLocalstorage();
        chatSocket.send(wssEvent.LOGOUT, {});

    },
    reLogin: (user: string, code: string) => {
        chatSocket.send(wssEvent.RE_LOGIN, { user, code })
    }
};