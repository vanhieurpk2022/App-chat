import { Link } from "react-router";
import SearchBox from "./SearchBox";
import { PersonAdd } from "react-bootstrap-icons";
import addPeople from "../../assets/addPeople.svg"
import { useState } from "react";
import RoomModal from "./RoomModal";
import MessageModal from "./MessageModal";

interface ChatListPanelHeaderProps {
}

export default function ChatListPanelHeader({ }: ChatListPanelHeaderProps) {
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [showMessageModal, setShowMessageModal] = useState(false);

    return (
        <>
            <div >
                <div className="d-flex flex-column gap-3">
                    <span className="fs-3 fw-semibold">Trò chuyện</span>
                    <div className="d-flex flex-row gap-2 align-items-center justify-content-center">
                        {/* box Seach */}
                        <SearchBox placeHolder="Tìm kiếm tên trong danh sách" />
                        <div className="d-flex gap-2 justify-content-center align-item-center">
                            <div className="btn-profile " style={{ cursor: "pointer" }} onClick={() => setShowMessageModal(true)}>
                                <PersonAdd size={25} />
                            </div>

                            <div className="btn-profile " style={{ cursor: "pointer" }} onClick={() => setShowRoomModal(true)}>
                                <img width={25} height={25} src={addPeople} />
                            </div>
                        </div>
                    </div>




                    <div className="d-flex flex-row gap-4 ">
                        <Link to="#" className="text-button active text-reset text-decoration-none rounded-3 p-2 small" >Tất cả</Link>
                        <Link to="#" className="text-button text-reset text-decoration-none p-2 rounded-3 p-2 small" >Chưa đọc</Link>
                        <Link to="#" className="text-button text-reset text-decoration-none p-2 rounded-3 p-2 small" >Nhóm</Link>
                    </div>
                </div>
            </div>
            {showRoomModal &&
                <RoomModal onChangeModal={() => setShowRoomModal((prev) => !prev)} />
            }
            {showMessageModal &&
                <MessageModal onChangeModal={() => setShowMessageModal((prev) => !prev)} />
            }
        </>

    );

}