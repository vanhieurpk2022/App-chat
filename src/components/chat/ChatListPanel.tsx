import { use, useEffect, useMemo, useState } from "react";
import Card from "../utils/Card";
import { userService } from "../../services/userService";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import { chatService } from "../../services/chatService";
import { selectChat, isRoomChat, setLoadingList } from "../../store/chatSlice";
import { formatTime } from "../../model/formatTime";
import { checkIsFile, decodeEmoji } from "../../model/EncodingEmoji";
import SearchBox from "../utils/SearchBox";
import { PersonAdd } from "react-bootstrap-icons";
import addPeople from "../../assets/addPeople.svg"
import { Link } from "react-router";
import RoomModal from "../utils/RoomModal";
import MessageModal from "../utils/MessageModal";
import type { UserListHoder } from "../../model/User";

interface ChatListPanelProps {
    roomImg: string;
    userImg: string;
}

export default function ChatListPanel({ roomImg, userImg }: ChatListPanelProps) {
    const dispatch = useDispatch<AppDispatch>();
    const { UserListHoder, selectedUser, isLoadingList } = useSelector((state: RootState) => state.chat);
    const { user, status, error, isAuthenticated } = useSelector((state: RootState) => state.auth);
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [showMessageModal, setShowMessageModal] = useState(false);
    const [inputSearch, setInputSearch] = useState<string>("");
    const [activeTab, setActiveTab] = useState<"all" | "unread" | "group">("all");

    const userListTags: UserListHoder[] = UserListHoder.filter((item) => {
        if (activeTab === "unread") return item.unReadCount !== 0;
        if (activeTab === "group") return item.userList?.type === 1;
        return true; // Trường hợp "all"
    });
    const authUser = user ?? "";
    const keyword = inputSearch.trim().toLowerCase();
    const searchFil = keyword ? userListTags.filter((item) => item.userList.name.toLowerCase().includes(keyword)) : userListTags;

    useEffect(() => {
        if (user && isAuthenticated) {
            dispatch(setLoadingList(true));
            userService.getUserList();
        }

    }, [user, isAuthenticated])

    const handleSelectUser = (userName: string) => {
        dispatch(selectChat(userName));
        const target = UserListHoder.find((us) => us.userList.name === userName);
        const isGroup = target?.userList.type === 1;

        dispatch(isRoomChat(isGroup));
        if (isGroup) {
            chatService.chatRoomGetMes(userName, 1);
        } else {
            chatService.chatPeopleGetMes(userName, 1);
        }
    };

    return (
        <div className="d-flex flex-column h-100 w-100 p-3" style={{ minHeight: 0, minWidth: 0 }}>
            <div >
                <div className="d-flex flex-column gap-3">
                    <span className="fs-3 fw-semibold">Trò chuyện</span>
                    <div className="d-flex flex-row gap-2 align-items-center justify-content-center">
                        {/* box Seach */}
                        <SearchBox placeHolder="Tìm kiếm tên trong danh sách" keyWord={inputSearch} onChange={setInputSearch} />
                        <div className="d-flex gap-2 justify-content-center align-item-center">
                            <div className="btn-profile " style={{ cursor: "pointer" }} onClick={() => setShowMessageModal(true)}>
                                <PersonAdd size={25} />
                            </div>

                            <div className="btn-profile " style={{ cursor: "pointer" }} onClick={() => setShowRoomModal(true)}>
                                <img width={25} height={25} src={addPeople} />
                            </div>
                        </div>
                    </div>

                    <div className="d-flex flex-row gap-4 justify-content-center">
                        <span className={`text-button  text-reset text-decoration-none rounded-3 p-2 small ${activeTab === "all" ? "active" : ""}`} onClick={() => setActiveTab("all")} style={{ cursor: "pointer" }} >Tất cả</span>
                        <span className={`text-button text-reset text-decoration-none p-2 rounded-3 p-2 small ${activeTab === "unread" ? "active" : ""}`} onClick={() => setActiveTab("unread")} style={{ cursor: "pointer" }}>Chưa đọc</span>
                        <span className={`text-button text-reset text-decoration-none p-2 rounded-3 p-2 small ${activeTab === "group" ? "active" : ""}`} onClick={() => setActiveTab("group")} style={{ cursor: "pointer" }}>Phòng</span>
                    </div>
                </div>
            </div>
            {showRoomModal &&
                <RoomModal onChangeModal={() => setShowRoomModal((prev) => !prev)} />
            }
            {showMessageModal &&
                <MessageModal onChangeModal={() => setShowMessageModal((prev) => !prev)} />
            }

            <div className="mt-3 d-flex flex-column flex-grow-1 overflow-y-auto overflow-x-hidden gap-2" style={{ minHeight: 0 }}>
                {isLoadingList ? <>
                    <div className="d-flex justify-content-center align-items-center flex-grow-1">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Đang tải...</span>
                        </div>
                    </div>
                </> :
                    (searchFil.length > 0) ?
                        (searchFil.map((user, i) => {
                            const rawContent = decodeEmoji(user.mes?.mes ?? "").trim();
                            const rawUrl = checkIsFile(rawContent);
                            const isRoom = user.mes?.type === 1;
                            const msg = !rawUrl ?
                                "" : user.mes?.name === authUser ?
                                    `Bạn: ${rawUrl}`
                                    : isRoom ? `${user.mes?.name}: ${rawUrl}` : rawUrl;

                            return (<Card onClick={() => handleSelectUser(user.userList.name)} key={`${user.userList.type}-${user.userList.name}-${i}`} imgRoom={roomImg} imgUser={userImg} isCommunity={user.userList.type == 1}
                                name={user.userList.name} time={formatTime(user.userList.actionTime)} message={msg} isActive={selectedUser === user.userList.name} countMess={user.unReadCount} />
                            )
                        }))
                        : <div className="text-center">Không tìm thấy</div>
                }
            </div>
        </div>
    );
}