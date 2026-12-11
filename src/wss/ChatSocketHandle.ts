import { nowString } from "../model/formatTime";
import { wssEvent } from "../model/webSocketUrl";
import { getNewMessage, selectChat, setPeopleMessage, setRoomMessage, setUsers, removeRoom, setOnline, setAccountExists, setJoinRoom, setCreateRoom, setError } from "../store/chatSlice";
import type { AppDispatch } from "../store/store";
import { chatSocket } from "./ChatWebSocket";

export function ChatSocketHandle(dispatch: AppDispatch) {
    const offs = [
        chatSocket.on(wssEvent.GET_USER_LIST, (msg) => {
            if (msg.status === "success") {
                dispatch(setUsers(msg.data));
            }
        }),
        chatSocket.on(wssEvent.CHAT_PEOPLE_GET_MES, (msg) => {
            if (msg.status === "success") {
                dispatch(setPeopleMessage(msg.data));
            } else {
                dispatch(setError("Không gửi được tin"));
            }
        }),
        chatSocket.on(wssEvent.CHAT_ROOM_CHAT_MES, (msg) => {
            if (msg.status === "success") {
                dispatch(setRoomMessage(msg.data))
            } else {
                dispatch(setError("Không gửi được tin"));
            }
        }),
        // lắng nghe người khác gửi tin nhắn đến
        chatSocket.on(wssEvent.SEND_CHAT, (msg) => {
            if (msg.status === "success") {
                dispatch(getNewMessage({ ...msg.data, createAt: nowString() }))
            }
        }),
        chatSocket.on(wssEvent.OUT_ROOM, (msg) => {
            if (msg.status === "success") {
                dispatch(removeRoom());
                dispatch(selectChat(null));
            } else {
                dispatch(setError("Bạn là chủ phòng, không thể rời khỏi phòng."))
            }
        }),
        chatSocket.on(wssEvent.CHECK_USER_ONLINE, (msg) => {
            if (msg.status === "success") {
                dispatch(setOnline(msg.data?.status));
            }
        }),
        chatSocket.on(wssEvent.CHECK_USER_EXITS, (msg) => {
            if (msg.status === "success") {
                dispatch(setAccountExists(msg.data?.status));
            } else {
                dispatch(setAccountExists(false));
            }

        }),
        chatSocket.on(wssEvent.JOIN_ROOM, (msg) => {
            if (msg.status === "success") {
                dispatch(setJoinRoom(true));
            } else {
                dispatch(setJoinRoom(false))
            }
        }),
        chatSocket.on(wssEvent.CREATE_ROOM, (msg) => {
            if (msg.status === "success") {
                dispatch(setCreateRoom(true));
            } else {
                dispatch(setCreateRoom(false));
            }
        })

    ]
    return () => offs.forEach((off) => off());
}