import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectChat, setAccountExists } from "../../store/chatSlice";
import type { RootState } from "../../store/store";
import { userService } from "../../services/userService";
import { chatService } from "../../services/chatService";

interface MessageModalProps {
    onChangeModal: () => void;
}
export default function MessageModal({ onChangeModal }: MessageModalProps) {
    const dispatch = useDispatch();
    const [messTo, setMessTo] = useState<string>("");
    const { isAccountExists, wsStatus } = useSelector((root: RootState) => root.chat);
    const [msg, setMsg] = useState("");
    const [isChecking, setIsChecking] = useState(false);
    const trimUser = messTo.trim()
    const handleCreateNewMess = () => {
        if (!trimUser || isChecking) return;
        setMsg("");
        if (wsStatus !== "connected") {
            setMsg("Mất kết nối server, vui lòng thử lại");
            return;
        }
        setIsChecking(true);
        dispatch(setAccountExists(null));
        userService.checkUserExits(trimUser)
    }

    useEffect(() => {
        if (!isChecking || isAccountExists === null) return;
        if (isAccountExists) {
            chatService.chatPeopleGetMes(trimUser, 1);
            dispatch(selectChat(messTo.trim()));
            dispatch(setAccountExists(null));
            onChangeModal();
        } else {
            setMsg("Không tìm thấy người dùng");
        }
        setIsChecking(false);
    }, [isAccountExists])

    return (
        <div>
            <div className="modal fade show d-block" tabIndex={-1} onClick={onChangeModal}>
                <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content border-0 pb-0">
                        <div className="modal-header border-0 pb-0">
                            <div>
                                <h5 className="modal-title py-1">Nhắn tin mới</h5>
                                <span className="small opacity-75">Tìm người dùng bằng tên tài khoản để bắt đầu trò chuyện riêng.</span>
                            </div>

                            <button type="button" className="btn-close" aria-label="Close" onClick={onChangeModal} />
                        </div>
                        <div className="modal-body mt-3">
                            <div className="d-flex flex-column">
                                <span className="fw-semibold mb-2">Tên người dùng</span>
                                <input autoFocus disabled={isChecking} value={messTo} onChange={(e) => { setMessTo(e.target.value); if (msg) setMsg("") }} type="text" className="form-control " placeholder="Nhập tên người dùng ..." />
                            </div>
                        </div>
                        {msg &&
                            (<div className="text-center text-danger small">{msg}</div>)
                        }

                        <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn text-white fw-semibold px-4 " style={{ backgroundColor: "#2D6A4F" }} onClick={handleCreateNewMess} disabled={isChecking || !messTo.trim()} >{isChecking ? "Đang tìm..." : "Bắt đầu"}</button>
                            <button type="button" className="btn btn-secondary " onClick={onChangeModal}>Quay lại</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="modal-backdrop fade show" />
        </div>
    );
}