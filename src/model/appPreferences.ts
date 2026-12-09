export interface AppPrivacyPrefs {
    showOnlineStatus: boolean;
    blockedUsers: string[];
}

export interface AppNotificationPrefs {
    directMessageNotif: boolean;
    groupMessageNotif: boolean;
    soundEnabled: boolean;
    dndEnabled: boolean;
    dndStart: string;
    dndEnd: string;
}

export function getPrivacyPrefs(): AppPrivacyPrefs {
    try {
        const raw = localStorage.getItem("qmes_settings_privacy");
        const parsed = raw ? JSON.parse(raw) : {};
        return {
            showOnlineStatus: parsed.showOnlineStatus ?? true,
            blockedUsers: Array.isArray(parsed.blockedUsers) ? parsed.blockedUsers : [],
        };
    } catch {
        return { showOnlineStatus: true, blockedUsers: [] };
    }
}

export function getNotificationPrefs(): AppNotificationPrefs {
    try {
        const raw = localStorage.getItem("qmes_settings_notifications");
        const parsed = raw ? JSON.parse(raw) : {};
        return {
            directMessageNotif: parsed.directMessageNotif ?? true,
            groupMessageNotif: parsed.groupMessageNotif ?? true,
            soundEnabled: parsed.soundEnabled ?? true,
            dndEnabled: parsed.dndEnabled ?? false,
            dndStart: parsed.dndStart || "22:00",
            dndEnd: parsed.dndEnd || "07:00",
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

export function isInQuietHours(startHHmm: string, endHHmm: string): boolean {
    const now = new Date();
    const curMinutes = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = startHHmm.split(":").map(Number);
    const [eh, em] = endHHmm.split(":").map(Number);
    if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return false;

    const startMin = sh * 60 + sm;
    const endMin = eh * 60 + em;

    if (startMin <= endMin) {
        return curMinutes >= startMin && curMinutes < endMin;
    }
    return curMinutes >= startMin || curMinutes < endMin;
}

export function playNotificationBeep() {
    try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 660;
        gain.gain.value = 0.06;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
            osc.stop();
            ctx.close();
        }, 160);
    } catch {
    }
}