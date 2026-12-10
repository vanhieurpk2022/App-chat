import { useState } from "react";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { chatSocket } from "../../wss/ChatWebSocket";
import { reLoginStarted } from "../../store/authSlice";
import { authService } from "../../services/authService";

export default function NotifyDisconnect() {
    const dispatch = useDispatch();
    const wsStatus = useSelector((s: RootState) => s.chat.wsStatus);
    const { user, reLoginCode } = useSelector((s: RootState) => s.auth);
    const [retrying, setRetrying] = useState(false);

    if (wsStatus !== "error" && wsStatus !== "disconnected" && !retrying) {
        return null;
    }

    const handleRetry = async () => {
        if (retrying) return;
        setRetrying(true);
        try {
            await chatSocket.connect();
            if (user && reLoginCode) {
                dispatch(reLoginStarted());
                authService.reLogin(user, reLoginCode);
            }
        } catch {
        } finally {
            setRetrying(false);
        }
    };

    return (
        <div className="position-absolute top-0 start-0 end-0 z-3 bg-danger-subtle text-danger py-2 px-3 d-flex align-items-center justify-content-center gap-2 small fw-medium">
            <FontAwesomeIcon icon={faTriangleExclamation} />
            <span>{retrying ? "Đang kết nối lại..." : "Mất kết nối tới máy chủ."}</span>
            <button
                type="button"
                className="btn btn-sm btn-outline-danger py-0 px-2"
                disabled={retrying}
                onClick={handleRetry}
            >
                {retrying ? "Đang thử..." : "Thử lại"}
            </button>
        </div>
    );
}