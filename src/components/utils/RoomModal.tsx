import { useEffect, useState } from "react";
import { chatService } from "../../services/chatService";
import { roomService } from "../../services/roomService";
import type { RootState } from "../../store/store";
import { useDispatch, useSelector } from "react-redux";
import { isRoomChat, selectChat, setCreateRoom, setJoinRoom } from "../../store/chatSlice";
import { userService } from "../../services/userService";

interface RoomModalProps {
    onChangeModal: () => void;
}

export default function RoomModal({ onChangeModal }: RoomModalProps) {
    const dispatch = useDispatch();
    const { joinRoom, createRoom } = useSelector((root: RootState) => root.chat);
    const [tabs, setTabs] = useState(false);
    const [roomName, setRoomName] = useState("");
    const [msg, setMsg] = useState("");
    const [isLoading, setLoading] = useState(false);


    const handleJoinRoomCreate = () => {
        if (!roomName || isLoading) return;
        //  Tham gia phòng
        if (!tabs) {
            if (!roomName) return;
            roomService.joinRoom(roomName);
            setLoading(true);
            return;
        }
        roomService.createRoom(roomName);
        setLoading(true);
    }

    useEffect(() => {
        if (!isLoading) return;
        if (!tabs) {
            if (!joinRoom) {
                setMsg("Không tìm thấy phòng!");
                setLoading(false);
                return;
            }
        } else {
            if (!createRoom) {
                setMsg("Phòng đã tồn tại!");
                setLoading(false);
                return;
            }
        }


        chatService.chatRoomGetMes(roomName, 1);
        userService.getUserList();
        dispatch(selectChat(roomName))
        dispatch(isRoomChat(true));
        dispatch(setJoinRoom(null));
        dispatch(setCreateRoom(null));
        setLoading(false);
        onChangeModal();
    }, [joinRoom, createRoom])

    return (
        <div>
            <div className="modal fade show d-block" tabIndex={-1} onClick={onChangeModal}>
                <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content border-0 pb-0">
                        <div className="modal-header border-0 pb-0">
                            <div>
                                <h5 className="modal-title py-1">Phòng trò chuyện</h5>
                                <span className="small opacity-75">Tạo phòng mới hoặc tham gia một phòng đã có.</span>
                            </div>

                            <button type="button" className="btn-close " aria-label="Close" onClick={onChangeModal} />
                        </div>
                        {/* Thanh chuyển Tab */}
                        <div className="m-auto d-flex flex-row w-75 p-1 rounded-3 mt-2" style={{ backgroundColor: "#F0F3EC" }}>
                            <div className={`d-flex justify-content-center align-items-center rounded-2 ${tabs ? "bg-white shadow-sm" : ""}`} style={{ width: "50%", height: "40px" }} >
                                <button className="btn border-0 w-100 fw-semibold" style={{ color: tabs ? "#1942BD" : "#6C757D" }} onClick={() => setTabs(true)} >   Tạo phòng </button>
                            </div>
                            <div
                                className={`d-flex justify-content-center align-items-center rounded-2 ${!tabs ? "bg-white shadow-sm" : ""}`}
                                style={{ width: "50%", height: "40px" }}>
                                <button className="btn border-0 w-100 fw-semibold" style={{ color: !tabs ? "#1942BD" : "#6C757D" }} onClick={() => setTabs(false)}                              >
                                    Tham gia phòng
                                </button>
                            </div>
                        </div>

                        <div className="modal-body">
                            <div className="d-flex flex-column gap-2">
                                <span className="fw-semibold small">Tên phòng</span>
                                <input type="text" value={roomName} onChange={(e) => { setRoomName(e.target.value); if (msg) setMsg("") }} className="form-control" placeholder="Nhập tên phòng..." />
                            </div>
                            <div className="text-danger opacity-75 text-center">{msg}</div>
                            {tabs ?
                                <>
                                    <div className="d-flex flex-column mt-4 p-2 rounded-3" style={{ backgroundColor: "#F0F3EC" }}>
                                        <span className="fw-semibold">Bạn sẽ trở thành chủ phòng.</span>
                                        <span className="small opacity-75">Bạn tự động trở thành thành viên đầu tiên của phòng.</span>
                                    </div>
                                </>
                                :
                                <>
                                    <div className="d-flex flex-column mt-4 p-2 rounded-3" style={{ backgroundColor: "#F0F3EC" }}>
                                        <span className="fw-semibold">Tham gia một phòng đã có.</span>
                                        <span className="small opacity-75">Nhập chính xác tên phòng bạn muốn tham gia.</span>
                                    </div>
                                </>
                            }


                        </div>

                        {/* Footer */}
                        <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn text-white fw-semibold px-4" style={{ backgroundColor: "#2D6A4F" }} onClick={() => handleJoinRoomCreate()} disabled={isLoading || !roomName}>
                                {isLoading ? "Đang xử lí" : tabs ? "Tạo" : "Tham gia"}
                            </button>
                            <button type="button" className="btn btn-secondary fw-semibold" onClick={onChangeModal} >
                                Quay lại
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="modal-backdrop fade show" />
        </div >
    )
}