import { nowString } from "../model/formatTime";
import { wssEvent } from "../model/webSocketUrl";
import {
    getNewMessage,
    selectChat,
    setPeopleMessage,
    setRoomMessage,
    setUsers,
    removeRoom,
    setOnline,
    setAccountExists
} from "../store/chatSlice";
import type { AppDispatch } from "../store/store";
import { chatSocket } from "./ChatWebSocket";

const PRIVACY_STORAGE_KEY = "qmes_settings_privacy";
const NOTIFICATION_STORAGE_KEY = "qmes_settings_notifications";

interface PrivacyPrefs {
    showOnlineStatus: boolean;
    blockedUsers: string[];
}

interface NotificationPrefs {
    directMessageNotif: boolean;
    groupMessageNotif: boolean;
    soundEnabled: boolean;
    dndEnabled: boolean;
    dndStart: string;
    dndEnd: string;
}

function readPrivacyPrefs(): PrivacyPrefs {
    try {
        const raw = localStorage.getItem(PRIVACY_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return {
            showOnlineStatus: parsed.showOnlineStatus ?? true,
            blockedUsers: Array.isArray(parsed.blockedUsers) ? parsed.blockedUsers : [],
        };
    } catch {
        return { showOnlineStatus: true, blockedUsers: [] };
    }
}

function readNotificationPrefs(): NotificationPrefs {
    try {
        const raw = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return {
            directMessageNotif: parsed.directMessageNotif ?? true,
            groupMessageNotif: parsed.groupMessageNotif ?? true,
            soundEnabled: parsed.soundEnabled ?? true,
            dndEnabled: parsed.dndEnabled ?? false,
            dndStart: typeof parsed.dndStart === "string" ? parsed.dndStart : "22:00",
            dndEnd: typeof parsed.dndEnd === "string" ? parsed.dndEnd : "07:00",
        };
    } catch {
        return {
            directMessageNotif: true,
            groupMessageNotif: true,
            soundEnabled: true,
            dndEnabled: false,
            dndStart: "22:00",
            dndEnd: "07:00",
        };
    }
}

function isInDoNotDisturbWindow(startTime: string, endTime: string): boolean {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);

    if ([startH, startM, endH, endM].some((n) => Number.isNaN(n))) {
        return false;
    }

    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;

    if (startMins <= endMins) {
        return currentMins >= startMins && currentMins < endMins;
    }
    return currentMins >= startMins || currentMins < endMins;
}

function playNotificationTone() {
    try {
        const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return;

        const ctx = new AudioContextClass();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(660, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
            ctx.close();
        }, 160);
    } catch {
    }
}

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
            }
        }),
        chatSocket.on(wssEvent.CHAT_ROOM_CHAT_MES, (msg) => {
            if (msg.status === "success") {
                dispatch(setRoomMessage(msg.data));
            }
        }),
        // lắng nghe người khác gửi tin nhắn đến
        chatSocket.on(wssEvent.SEND_CHAT, (msg) => {
            if (msg.status === "success" && msg.data) {
                const privacy = readPrivacyPrefs();
                const senderName = String(msg.data.name ?? "").trim().toLowerCase();

                const isBlocked = privacy.blockedUsers.some(
                    (blocked) => blocked.trim().toLowerCase() === senderName
                );
                if (isBlocked) return;

                dispatch(getNewMessage({ ...msg.data, createAt: nowString() }));

                const notif = readNotificationPrefs();
                const isRoomMsg = msg.data.type === 1;
                const typeAllowed = isRoomMsg ? notif.groupMessageNotif : notif.directMessageNotif;
                const inQuietHours = notif.dndEnabled && isInDoNotDisturbWindow(notif.dndStart, notif.dndEnd);

                if (typeAllowed && notif.soundEnabled && !inQuietHours) {
                    playNotificationTone();
                }
            }
        }),
        chatSocket.on(wssEvent.OUT_ROOM, (msg) => {
            if (msg.status === "success") {
                dispatch(removeRoom());
                dispatch(selectChat(null));
            }
        }),
        chatSocket.on(wssEvent.CHECK_USER_ONLINE, (msg) => {
            if (msg.status === "success") {
                const privacy = readPrivacyPrefs();
                const onlineStatus = Boolean(msg.data?.status) && privacy.showOnlineStatus;
                dispatch(setOnline(onlineStatus));
            }
        }),
        chatSocket.on(wssEvent.CHECK_USER_EXITS, (msg) => {
            if (msg.status === "success") {
                dispatch(setAccountExists(msg.data?.status));
            }
        })
    ];
    return () => offs.forEach((off) => off());
}