import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserList, UserListHoder } from "../model/User";
import type { ChatMess, ChatPeopleFormat, Message } from "../model/Message";
import type { SocketStatus } from "../wss/ChatWebSocket";

// đang lấy cho cây panel
export interface ChatTemp {
    UserListHoder: UserListHoder[];
    selectedUser?: string | null;
    chatMess: ChatMess[];
    isRoom: boolean;
    chatRoom: ChatPeopleFormat | null;
    isLoading: boolean;
    highlightId: number | null;
    highlightKeyWord: string | null;
    isOnline: boolean;
    isAccountExists: boolean | null;
    joinRoom: boolean | null;
    createRoom: boolean | null;
    error: string | null;
    page: number;
    hasMore: boolean;
    isLoadingList: boolean;
    wsStatus: SocketStatus;
}
const initialState: ChatTemp = {
    UserListHoder: [],
    selectedUser: null,
    chatMess: [],
    isRoom: false,
    chatRoom: null,
    isLoading: false,
    highlightId: null,
    highlightKeyWord: null,
    isOnline: false,
    isAccountExists: false,
    joinRoom: null,
    createRoom: null,
    error: null,
    page: 1,
    hasMore: true,
    isLoadingList: false,
    wsStatus: "connecting" as SocketStatus,


}


const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setUsers: (state, action: PayloadAction<UserList[]>) => {
            state.UserListHoder = action.payload.map(user => ({
                userList: user,
                mes: null,
                actionTime: "",
                unReadCount: 0,
            }));
            state.isLoadingList = false;
        },
        selectChat: (state, action: PayloadAction<string | null>) => {
            state.page = 2;
            state.selectedUser = action.payload;
            if (state.selectedUser !== action.payload) {
                state.isOnline = false;
            }
            state.chatRoom = null;
            state.isOnline = false;
            state.chatMess = [];
            state.isLoading = true;
            state.hasMore = true;
            state.isLoadingList = false;
            // reset Read
            const holder = state.UserListHoder.find((item) => item.userList.name === action.payload);
            if (holder) {
                holder.unReadCount = 0;
            }
        },
        setPeopleMessage: (state, action: PayloadAction<ChatMess[]>) => {
            state.chatRoom = null;
            const messages = action.payload || [];

            const { merged, hasMore } = mergeChatData(state.chatMess, messages, false);

            state.chatMess = merged;
            state.hasMore = hasMore;
            state.isLoading = false;
        },
        isRoomChat: (state, action: PayloadAction<boolean>) => {
            state.isRoom = action.payload;
        },
        setRoomMessage: (state, action: PayloadAction<ChatPeopleFormat>) => {
            state.chatMess = [];
            const messages = action.payload.chatData || [];

            if (state.chatRoom && state.chatRoom.name === action.payload.name) {

                const { merged, hasMore } = mergeChatData(state.chatRoom.chatData, messages, true);
                state.chatRoom.chatData = merged;
                state.hasMore = hasMore;
            } else
                // lần đầu mở phòng (null) khớp phòng đang chọn gán mới
                if (!state.selectedUser || state.selectedUser === action.payload.name) {
                    state.chatRoom = action.payload;
                    state.hasMore = messages.length >= 50;
                }

            state.isLoading = false;
        },
        // khi tin nhắn != selectedUser (Nhận tin nhắn đến)
        getNewMessage: (state, action: PayloadAction<Message>) => {
            const isIncomingRoom = action.payload.type === 1;
            const conversationKey = isIncomingRoom ? action.payload.to : action.payload.name;

            const isCurrentActiveChat = isIncomingRoom
                ? state.isRoom && state.selectedUser === action.payload.to
                : !state.isRoom && state.selectedUser === action.payload.name;

            // 1. Đẩy vào khung chat nếu đang mở màn hình chat đó
            if (isCurrentActiveChat) {
                if (isIncomingRoom) {
                    state.chatRoom?.chatData.unshift(action.payload);
                } else {
                    state.chatMess.unshift(action.payload);
                }
            }

            // 2. Tìm cuộc hội thoại trong danh sách bên trái
            const targetIndex = state.UserListHoder.findIndex(
                (item) => item.userList.name === conversationKey
            );

            if (targetIndex !== -1) {
                const holder = state.UserListHoder[targetIndex];

                // cập nhật tin nhắn mới nhất vào holder.mes để hiện preview trên Card
                holder.mes = action.payload;
                holder.userList.actionTime = action.payload.createAt ?? "";

                // ĐANG MỞ xem thì unReadCount = 0, nếu CHƯA MỞ thì tăng thêm 1
                if (isCurrentActiveChat) {
                    holder.unReadCount = 0;
                } else {
                    holder.unReadCount = (holder.unReadCount || 0) + 1;
                }

                // Đẩy cuộc hội thoại lên vị trí đầu tiên của danh sách
                state.UserListHoder.splice(targetIndex, 1);
                state.UserListHoder.unshift(holder);
            } else {
                // Người lạ nhắn đến lần đầu -> Thêm mới vào đầu danh sách
                state.UserListHoder.unshift({
                    userList: {
                        name: conversationKey,
                        type: action.payload.type,
                        actionTime: action.payload.createAt ?? ""
                    },
                    mes: action.payload,
                    unReadCount: isCurrentActiveChat ? 0 : 1
                });
            }
        },
        // bản thân gửi tin nhắn đi
        // đẩy việc thêm createdAt lên
        addOwnerMessage: (state, action: PayloadAction<ChatMess>) => {
            if (state.isRoom) state.chatRoom?.chatData.unshift(action.payload);
            else state.chatMess.unshift(action.payload);

            if (state.selectedUser) {
                const targetIndex = state.UserListHoder.findIndex((item) => item.userList.name === state.selectedUser);
                if (targetIndex !== -1) {
                    const holder = state.UserListHoder[targetIndex];
                    holder.mes = action.payload;
                    holder.userList.actionTime = action.payload.createAt ?? "";
                    holder.unReadCount = 0;

                    // di chuyển tin nhắn lên đầu
                    state.UserListHoder.splice(targetIndex, 1);
                    state.UserListHoder.unshift(holder);
                } else {
                    state.UserListHoder.unshift({
                        userList: {
                            name: state.selectedUser,
                            type: action.payload.type,
                            actionTime: action.payload.createAt ?? ""
                        },
                        mes: action.payload,
                        unReadCount: 0,
                    });
                }
            }
        },
        setHighlightId: (state, action: PayloadAction<number | null>) => {
            state.highlightId = action.payload;
        },
        setHighlightKeyWords: (state, action: PayloadAction<string | null>) => {
            state.highlightKeyWord = action.payload;
        },
        setOnline: (state, action: PayloadAction<boolean>) => {
            state.isOnline = action.payload;
        },
        removeRoom: (state) => {
            if (!state.chatRoom) return;
            state.UserListHoder = state.UserListHoder.filter((prev) => prev.userList.name !== state.selectedUser);
        },
        setAccountExists: (state, action: PayloadAction<boolean | null>) => {
            state.isAccountExists = action.payload;
        },
        setJoinRoom: (state, action: PayloadAction<boolean | null>) => {
            state.joinRoom = action.payload;
        },
        setCreateRoom: (state, action: PayloadAction<boolean | null>) => {
            state.createRoom = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },

        setPage: (state) => {
            state.page = state.page + 1;
            state.isLoading = true;
        },
        setLoadingList: (state, action: PayloadAction<boolean>) => {
            state.isLoadingList = action.payload;
        },
        setWsStatus: (state, action: PayloadAction<SocketStatus>) => {
            state.wsStatus = action.payload;
        },
        resetStatusChat: (state) => {
            state.error = null;
            state.isLoading = false;
            state.isLoadingList = false;
        }
    }
})

function mergeChatData(current: ChatMess[], incoming: ChatMess[], room: boolean): {
    merged: ChatMess[];
    hasMore: boolean;
} {
    if (incoming.length === 0) {
        return { merged: current, hasMore: false };
    }
    const existingIds = new Set(current.map((m) => m.id));
    const olderMessages = incoming.filter((m) => m.id == null || !existingIds.has(m.id));
    return {
        merged: room
            ? [...current, ...olderMessages]   // room: tin cũ lên đầu
            : [...current, ...olderMessages],  // 1-1: tin cũ xuống cuối
        hasMore: incoming.length >= 50,
    };
}


export const { resetStatusChat, setUsers, selectChat, setPeopleMessage, isRoomChat, setRoomMessage, addOwnerMessage, getNewMessage, setHighlightId, setHighlightKeyWords, setOnline, removeRoom, setAccountExists, setJoinRoom, setCreateRoom, setError, setPage, setLoadingList, setWsStatus } = chatSlice.actions;
export default chatSlice.reducer;

