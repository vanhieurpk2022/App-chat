import { PersonAdd } from "react-bootstrap-icons";
import addPeople from "../../assets/addPeople.svg";
import { useState } from "react";
import RoomModal from "./RoomModal";
import MessageModal from "./MessageModal";
import SearchBox from "./SearchBox";

export type ChatFilterType = "all" | "unread" | "room";

interface ChatListPanelHeaderProps {
    searchKeyword: string;
    onSearchChange: (value: string) => void;
    activeFilter: ChatFilterType;
    onFilterChange: (filter: ChatFilterType) => void;
}

export default function ChatListPanelHeader({
                                                searchKeyword,
                                                onSearchChange,
                                                activeFilter,
                                                onFilterChange,
                                            }: ChatListPanelHeaderProps) {
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [showMessageModal, setShowMessageModal] = useState(false);

    return (
        <>
            <div>
                <div className="d-flex flex-column gap-3">
                    <span className="fs-3 fw-semibold">Trò chuyện</span>
                    <div className="d-flex flex-row gap-2 align-items-center justify-content-center">
                        <SearchBox
                            keyWord={searchKeyword}
                            onChange={onSearchChange}
                            placeHolder="Tìm kiếm tên trong danh sách"
                        />
                        <div className="d-flex gap-2 justify-content-center align-items-center">
                            <div
                                className="btn-profile p-2 rounded-3"
                                style={{ cursor: "pointer" }}
                                onClick={() => setShowMessageModal(true)}
                                title="Nhắn tin mới"
                            >
                                <PersonAdd size={22} />
                            </div>

                            <div
                                className="btn-profile p-2 rounded-3"
                                style={{ cursor: "pointer" }}
                                onClick={() => setShowRoomModal(true)}
                                title="Tạo phòng mới"
                            >
                                <img width={22} height={22} src={addPeople} alt="Tạo phòng" />
                            </div>
                        </div>
                    </div>

                    <div className="d-flex flex-row gap-3">
                        <button
                            type="button"
                            onClick={() => onFilterChange("all")}
                            className={`btn btn-sm text-button rounded-3 px-3 py-1 small border-0 ${
                                activeFilter === "all" ? "active fw-semibold" : "bg-transparent text-dark"
                            }`}
                        >
                            Tất cả
                        </button>
                        <button
                            type="button"
                            onClick={() => onFilterChange("unread")}
                            className={`btn btn-sm text-button rounded-3 px-3 py-1 small border-0 ${
                                activeFilter === "unread" ? "active fw-semibold" : "bg-transparent text-dark"
                            }`}
                        >
                            Chưa đọc
                        </button>
                        <button
                            type="button"
                            onClick={() => onFilterChange("room")}
                            className={`btn btn-sm text-button rounded-3 px-3 py-1 small border-0 ${
                                activeFilter === "room" ? "active fw-semibold" : "bg-transparent text-dark"
                            }`}
                        >
                            Nhóm
                        </button>
                    </div>
                </div>
            </div>

            {showRoomModal && (
                <RoomModal onChangeModal={() => setShowRoomModal((prev) => !prev)} />
            )}
            {showMessageModal && (
                <MessageModal onChangeModal={() => setShowMessageModal((prev) => !prev)} />
            )}
        </>
    );
}