import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { reLoginStopped } from "../store/authSlice";

export function useReLoginSpinner(timeoutMs = 10000) {
    const dispatch = useDispatch<AppDispatch>();
    const isReLogging = useSelector((s: RootState) => s.auth.isReLogging);

    // server không trả lời thì không xoay mãi
    useEffect(() => {
        if (!isReLogging) return;
        const timer = setTimeout(() => dispatch(reLoginStopped()), timeoutMs);
        return () => clearTimeout(timer);
    }, [isReLogging, timeoutMs, dispatch]);

    return isReLogging;
}