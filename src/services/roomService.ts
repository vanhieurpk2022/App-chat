import { wssEvent } from "../model/webSocketUrl";
import { chatSocket } from "../wss/ChatWebSocket";

export const roomService = {
    createRoom: (name: string) => {
        chatSocket.send(wssEvent.CREATE_ROOM, { name });
    },
    joinRoom: (name: string) => {
        chatSocket.send(wssEvent.JOIN_ROOM, { name })
    },
    outRoom: (name: string) => {
        chatSocket.send(wssEvent.OUT_ROOM, { name })
    }
}