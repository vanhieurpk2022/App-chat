import { useEffect, useMemo, useState } from "react";
import Card from "../utils/Card";
import ChatListPanelHeader, { type ChatFilterType } from "../utils/ChatListPanelHeader";
import { userService } from "../../services/userService";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import { chatService } from "../../services/chatService";
import { selectChat, isRoomChat } from "../../store/chatSlice";
import { formatTime } from "../../model/formatTime";
import { checkIsFile, decodeEmoji } from "../../model/EncodingEmoji";

interface ChatListPanelProps {
    roomImg: string;
    userImg: string;
}

export default function ChatListPanel({ roomImg, userImg }: ChatListPanelProps) {
    const dispatch = useDispatch<AppDispatch>();
    const { UserListHoder, selectedUser } = useSelector((state: RootState) => state.chat);
    const authUser = useSelector((state: RootState) => state.auth.user);

    const [searchKeyword, setSearchKeyword] = useState("");
    const [activeFilter, setActiveFilter] = useState<ChatFilterType>("all");

    useEffect(() => {
        if (authUser) {
            userService.getUserList();
        }
    }, [authUser]);

    const filteredUsers = useMemo(() => {
        const keyword = searchKeyword.trim().toLowerCase();

        return UserListHoder.filter((holder) => {
            const nameMatch = !keyword || holder.userList.name.toLowerCase().includes(keyword);
            if (!nameMatch) return false;

            if (activeFilter === "unread") {
                return (holder.unReadCount ?? 0) > 0;
            }
            if (activeFilter === "room") {
                return holder.userList.type === 1;
            }
            return true;
        });
    }, [UserListHoder, searchKeyword, activeFilter]);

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
        <div className="d-flex flex-column h-100" style={{ minHeight: 0 }}>
            <ChatListPanelHeader
                searchKeyword={searchKeyword}
                onSearchChange={setSearchKeyword}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
            />
            <div
                className="mt-3 d-flex flex-column flex-grow-1 overflow-y-auto overflow-x-hidden gap-2"
                style={{ minHeight: 0 }}
            >
                {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => {
                        const rawContent = decodeEmoji(user.mes?.mes ?? "").trim();
                        const rawUrl = checkIsFile(rawContent);
                        const isRoom = user.mes?.type === 1;
                        const msg = !rawUrl
                            ? ""
                            : user.mes?.name === authUser
                                ? `Bạn: ${rawUrl}`
                                : isRoom
                                    ? `${user.mes?.name}: ${rawUrl}`
                                    : rawUrl;

                        return (
                            <Card
                                onClick={() => handleSelectUser(user.userList.name)}
                                key={user.userList.name}
                                imgRoom={roomImg}
                                imgUser={userImg}
                                isCommunity={user.userList.type === 1}
                                name={user.userList.name}
                                time={formatTime(user.userList.actionTime)}
                                message={msg}
                                isActive={selectedUser === user.userList.name}
                                countMess={user.unReadCount}
                            />
                        );
                    })
                ) : (
                    <div className="text-center text-secondary small py-4">
                        Không có cuộc trò chuyện phù hợp.
                    </div>
                )}
            </div>
        </div>
    );
}