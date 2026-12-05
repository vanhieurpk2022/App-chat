import { useState } from "react";
import { roomService } from "../../services/roomService";

interface RoomModalProps {
    onChangeModal: () => void;
}

export default function RoomModal({ onChangeModal }: RoomModalProps) {
    const [roomName, setRoomName] = useState("");
    const [error, setError] = useState("");

    const handleCreateRoom = () => {
        const cleanName = roomName.trim();
        if (!cleanName) {
            setError("Vui lòng nhập tên phòng.");
            return;
        }
        roomService.createRoom(cleanName);
        onChangeModal();
    };

    return (
        <div>
            <div className="modal fade show d-block" tabIndex={-1} onClick={onChangeModal}>
                <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content border-0 pb-0">
                        <div className="modal-header border-0 pb-0">
                            <div>
                                <h5 className="modal-title py-1">Tạo Phòng mới</h5>
                                <span className="small opacity-75">Tạo một không gian chung để trò chuyện cùng mọi người.</span>
                            </div>
                            <button type="button" className="btn-close" aria-label="Close" onClick={onChangeModal} />
                        </div>
                        <div className="modal-body mt-3">
                            <div className="d-flex flex-column gap-2">
                                <span className="fw-semibold small">Tên phòng</span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Nhập tên phòng..."
                                    value={roomName}
                                    onChange={(e) => {
                                        setRoomName(e.target.value);
                                        if (error) setError("");
                                    }}
                                />
                                {error && <span className="text-danger small">{error}</span>}
                            </div>
                            <div className="d-flex flex-column mt-4 p-2 rounded-3" style={{ backgroundColor: "#F0F3EC" }}>
                                <span className="fw-semibold">Bạn sẽ trở thành chủ phòng.</span>
                                <span className="small opacity-75">Bạn tự động trở thành thành viên đầu tiên của phòng.</span>
                            </div>
                        </div>
                        <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn btn-primary" onClick={handleCreateRoom}>
                                Tạo
                            </button>
                            <button type="button" className="btn btn-secondary" onClick={onChangeModal}>
                                Quay lại
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show" />
        </div>
    );
}