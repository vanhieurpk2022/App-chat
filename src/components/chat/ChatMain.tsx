import { CameraVideo, ChatDots, CircleFill, EmojiSmile, HandThumbsUpFill, LayoutSidebarReverse, Person, PlusLg, Search, Telephone } from "react-bootstrap-icons";
import EmojiPicker, { type EmojiClickData } from "emoji-picker-react";
import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent } from "react";
import type { ChatMess } from "../../model/Message";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { chatService } from "../../services/chatService";
import { addOwnerMessage, setPage } from "../../store/chatSlice";
import { formatClock, formatDateLabel, formatTime, nowString } from "../../model/formatTime";
import { decodeEmoji, encodeEmoji, isEmojiOnly } from "../../model/EncodingEmoji";
import FilePreviewItem from "../utils/FilePreviewItem";
import { cloudinaryService } from "../../services/cloudinaryService";
import send from "../../assets/send.svg"
import userImg from "../../assets/User.svg"
import { userService } from "../../services/userService"
import MessageContent from "../utils/MessageContent";
import dayjs from "dayjs";

interface ChatMainProps {
    title?: string | null;
    messages: ChatMess[];
    onShow: () => void;
    isShow: boolean;
    isRoom: boolean;
    countNumber?: number;
    imgUrl: string;
    onSearch: () => void;
}


export default function ChatMain({ onShow, isShow, messages, title, isRoom, countNumber, imgUrl, onSearch }: ChatMainProps) {
    const dispatch = useDispatch();
    const [showEmoji, setEmoij] = useState(false);
    const [inputMessage, setInputMessage] = useState<string>("");
    const bottomRef = useRef<HTMLDivElement>(null);
    const { isLoading, selectedUser, highlightId, highlightKeyWord, isOnline, error, page, hasMore, wsStatus } = useSelector((state: RootState) => state.chat);
    const user = useSelector((state: RootState) => state.auth.user);

    // on Scroll
    const containerRef = useRef<HTMLDivElement>(null);
    const isInitialScrollDoneRef = useRef(false);
    const prevScrollHeightRef = useRef<number | null>(null);
    const prevScrollTopRef = useRef(0);
    const nearBottomRef = useRef(true);

    // đổi cuộc trò chuyện -> reset lại
    useEffect(() => {
        isInitialScrollDoneRef.current = false;
        prevScrollHeightRef.current = null;
        setSelectedFile([]);
        setInputMessage("");
    }, [selectedUser])

    const handleScroll = () => {
        const el = containerRef.current;
        if (!el || !selectedUser || !isInitialScrollDoneRef.current) return;
        nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 150;


        if (isLoading || !hasMore) return;
        if (el.scrollTop < 100) {
            // giữ lại chiều cao
            prevScrollHeightRef.current = el.scrollHeight;
            prevScrollTopRef.current = el.scrollTop;

            if (isRoom) {
                chatService.chatRoomGetMes(selectedUser, page);
            } else {
                chatService.chatPeopleGetMes(selectedUser, page);
            }
            dispatch(setPage());
        }
    }

    // giữ vị trí đọc sau khi chèn tin cũ, hoặc cuộc xuống đáy lần đầu mở chat
    useLayoutEffect(() => {
        const el = containerRef.current;
        if (!el || isLoading) return;

        if (!isInitialScrollDoneRef.current && messages.length > 0) {
            el.scrollTop = el.scrollHeight;
            isInitialScrollDoneRef.current = true;
            return;
        }
        if (prevScrollHeightRef.current !== null) {
            const addedHeight = el.scrollHeight - prevScrollHeightRef.current;
            el.scrollTop = prevScrollTopRef.current + addedHeight;
            prevScrollHeightRef.current = null;
        }
    }, [messages.length, isLoading])

    const fileInputRef = useRef<HTMLInputElement>(null);
    const MAX_FILE = 10;
    const [selectedFile, setSelectedFile] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const hasContent = selectedFile.length > 0 || inputMessage.trim().length > 0;

    useEffect(() => {
        if (isRoom || !selectedUser) return;
        userService.checkUserOnline(selectedUser);
    }, [selectedUser, isRoom]);

    const last = messages.at(-1);
    useEffect(() => {
        if (!isInitialScrollDoneRef.current || prevScrollHeightRef.current !== null) return;

        const isMyMessage = last?.name === user;

        if (nearBottomRef.current || isMyMessage) {
            bottomRef.current?.scrollIntoView({ behavior: "instant" });
        }
    }, [messages.length, last?.id, last?.mes, last?.name, user]);


    // highlight
    useEffect(() => {
        if (highlightId == null) return;
        document.getElementById(`msg-${highlightId}`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, [highlightId]);



    const handleEmojiPicker = (emojiData: EmojiClickData) => {
        setInputMessage((prev) => prev + emojiData.emoji)
    }

    const sendMessage = async () => {
        const text = inputMessage.trim();
        if (!user || !selectedUser || loading) return;
        if (!text && selectedFile.length === 0) return;

        let nextId = messages.at(-1)?.id ?? 0;
        const isDisconnected = wsStatus === "error" || wsStatus === "disconnected";

        const sendOne = (content: string) => {
            chatService.sendChat(isRoom ? "room" : "people", selectedUser, content);
            dispatch(addOwnerMessage({
                id: ++nextId,
                name: user,
                to: selectedUser,
                mes: content,
                type: isRoom ? 1 : 0, // 0 = chat 1-1, 1 = phòng
                createAt: nowString(),
                ...(isDisconnected && { flag: 1 }),
            }));
        }

        if (text) {
            sendOne(encodeEmoji(text));
            setInputMessage("");
        }

        if (selectedFile.length === 0) return;
        setLoading(true);
        try {
            const results = await Promise.all(
                selectedFile.map((prev) => cloudinaryService.upload(prev))
            );
            results.forEach((r, i) => {
                const f = selectedFile[i];
                sendOne(`${r.url}#name=${encodeURIComponent(f.name)}&size=${f.size}`);
            });
            setSelectedFile([]);
        } catch (error) {
            console.log("Upload file thất bại:", error);
        } finally {
            setLoading(false);
        }
    }

    const keyhandleMessage = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== "Enter" || e.nativeEvent.isComposing || loading) return;
        e.preventDefault();
        sendMessage();
    }

    const sendIconLike = (icon: string) => {
        if (!user || !selectedUser) return;
        const msg = encodeEmoji(icon);
        chatService.sendChat(isRoom ? "room" : "people", selectedUser ?? "", msg)
        dispatch(addOwnerMessage({
            id: (messages.at(-1)?.id ?? 0) + 1,
            name: user,
            to: selectedUser,
            mes: msg,
            type: isRoom ? 1 : 0,                    // 0 = chat 1-1, 1 = phòng
            createAt: nowString(),
        }))
    }


    // file Event
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newFiles = Array.from(e.target.files ?? []);
        if (newFiles.length === 0) return;

        setSelectedFile((prev) => [...prev, ...newFiles].slice(0, MAX_FILE));
        e.target.value = "";
    }

    const removeFile = (index: number) => {
        setSelectedFile((prev) => prev.filter((_, i) => i !== index));
    }

    // Handle onPaste
    const handleOnPaste = (e: ClipboardEvent<HTMLInputElement>) => {
        const files = Array.from(e.clipboardData.files);
        if (files.length === 0) return;

        e.preventDefault();
        if (loading) return;

        setSelectedFile((prev) => [...prev, ...files].slice(0, MAX_FILE))
    }



    return (
        <div className="h-100 w-100 d-flex flex-column ">
            {/* Header */}
            <div className="d-flex flex-row align-items-center gap-3 w-100 p-3">

                <div className="rounded-circle overflow-hidden flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: "44px", height: "44px", backgroundColor: "#F0F3EC" }}>
                    <img style={{ objectFit: 'cover' }} src={imgUrl} width="24" height="24" alt="" />
                </div>

                <div >
                    <span className="fs-5 fw-semibold">{title}</span>
                    <div className="d-flex align-items-center gap-2">
                        {isRoom ?
                            <>
                                <div className="d-flex flex-row align-items-center gap-2">
                                    <small>Cộng đồng </small>
                                    <CircleFill className="text-secondary" size={5} />
                                    <div className="d-flex flex-row align-items-center  gap-2">
                                        <Person />
                                        <small>{countNumber} thành viên</small>
                                    </div>


                                </div>
                            </>

                            : isOnline ?
                                <>
                                    <div className="rounded-circle bg-success flex-grow-0" style={{ width: "10px", height: "10px" }}></div>
                                    <span className="small text-secondary">Đang hoạt động</span>
                                </>
                                : <>
                                    <div className="rounded-circle bg-secondary flex-grow-0" style={{ width: "10px", height: "10px" }}></div>
                                    <span className="small text-secondary">{formatTime(messages.at(-1)?.createAt)}</span>
                                </>
                        }

                    </div>
                </div>
                <div className="d-flex align-items-center gap-3 ms-auto me-3">
                    {/* <button className="btn-profile btn border-0 d-inline-flex align-items-center justify-content-center p-2 rounded-3"
                        style={{ cursor: "pointer" }}>
                        <Telephone size={24} />
                    </button>
                    <button className="btn-profile btn border-0 d-inline-flex align-items-center justify-content-center p-2 rounded-3"
                        style={{ cursor: "pointer" }}>
                        <CameraVideo size={24} />
                    </button> */}
                    <button className="btn-profile btn border-0 d-inline-flex align-items-center justify-content-center p-2 rounded-3"
                        onClick={onSearch}
                        style={{ cursor: "pointer" }}>
                        <Search size={20} />
                    </button>


                    <button onClick={onShow} className="btn-profile border-0 btn d-inline-flex align-items-center justify-content-center p-2 rounded-3"
                        style={{ backgroundColor: isShow ? "#DBEAFE" : "transparent", cursor: "pointer" }}>
                        <LayoutSidebarReverse size={20} color={isShow ? "#2563EB" : ""} />
                    </button>
                </div>


            </div>
            {/* Main Chat */}
            <div ref={containerRef} onScroll={handleScroll} className="d-flex flex-column h-100 overflow-auto pb-5" style={{ backgroundColor: "#EBECF0" }}>
                {isLoading && messages.length > 0 && hasMore && (
                    <div className="d-flex justify-content-center mt-3 align-items-center flex-grow-1">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Đang tải...</span>
                        </div>
                    </div>
                )}
                {isLoading && messages.length === 0 ?
                    <div className="d-flex justify-content-center align-items-center flex-grow-1">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Đang tải...</span>
                        </div>
                    </div>
                    : messages.length > 0 ? messages.map((mess, i) => {

                        const prev = messages[i - 1];
                        const next = messages[i + 1];

                        const isFirstOfGroup = !prev || prev.name !== mess.name; // đầu cụm tin liên tiếp
                        const isLastOfGroup = !next || next.name !== mess.name;  // cuối cụm
                        const mt = isFirstOfGroup ? "mt-3" : "mt-1";             // tin cùng cụm sát nhau hơn
                        const time = formatClock(mess.createAt);
                        const showBadge = !prev || !dayjs(prev.createAt).isSame(dayjs(mess.createAt), "day");


                        const text = decodeEmoji(mess.mes);
                        const emoijOnly = isEmojiOnly(text);
                        const scrollToBottom = () => {
                            const el = containerRef.current;
                            if (el && nearBottomRef.current) el.scrollTop = el.scrollHeight;
                        }
                        const isHighlight = highlightId === mess.id;


                        return (
                            <div key={mess.id}>
                                {showBadge && (
                                    <div className="d-flex justify-content-center my-3">
                                        <span
                                            className="badge rounded-pill text-white fw-medium px-3 py-1"
                                            style={{ backgroundColor: "rgba(156, 163, 175, 0.7)" }}
                                        >
                                            {formatDateLabel(mess.createAt ?? "")}
                                        </span>
                                    </div>
                                )}
                                {mess.name === user ?
                                    <div id={`msg-${mess.id}`} className={`d-flex flex-column align-items-end me-3 ${mt} `}>
                                        <div className={` bg-primary-subtle shadow px-3 py-2 rounded-3 text-break ${emoijOnly ? "fs-3" : ""} `} style={{ color: "#253652", maxWidth: "calc(60% - 48px)" }}>
                                            <MessageContent text={text} onLoad={scrollToBottom} keyword={isHighlight ? highlightKeyWord ?? "" : ""} />
                                        </div>
                                        {mess.flag === 1 ? <span className=" text-danger mt-1" style={{ fontSize: "0.75rem" }}>
                                            Xảy ra lỗi
                                        </span> : error !== null ? (<span className=" text-danger mt-1" style={{ fontSize: "0.75rem" }}>
                                            Xảy ra lỗi
                                        </span>) : (isLastOfGroup && (
                                            <span className="text-secondary mt-1" style={{ fontSize: "0.75rem" }}>{time}</span>
                                        ))}

                                    </div>
                                    :
                                    <div id={`msg-${mess.id}`} className={`d-flex flex-row gap-4 ms-3 ${mt} `}>
                                        <div className=" rounded-circle overflow-hidden mt-auto flex-shrink-0" style={{ height: 32, width: 32 }}>
                                            {isLastOfGroup && (
                                                <img src={userImg} alt="" width="100%" height="100%" style={{ objectFit: "cover" }} />
                                            )}
                                        </div>

                                        <div style={{ maxWidth: "calc(60% - 48px)" }}>
                                            <div className="border bg-white shadow px-3 py-2 rounded-3">
                                                {isRoom && isFirstOfGroup && (
                                                    <>
                                                        <small className="text-secondary">{mess.name}</small>
                                                        <br />
                                                    </>
                                                )}
                                                <span className={`text-break ${emoijOnly ? "fs-3" : ""}`}>
                                                    <MessageContent text={text} onLoad={scrollToBottom} keyword={isHighlight ? highlightKeyWord ?? "" : ""} /></span>
                                            </div>
                                            {isLastOfGroup && (
                                                <div className="text-secondary mt-1" style={{ fontSize: "0.75rem" }}>{time}</div>
                                            )}
                                        </div>
                                    </div>
                                }
                            </div>

                        )

                    }) :
                        <div className="d-flex flex-column justify-content-center align-items-center flex-grow-1 text-secondary text-center px-4">
                            <div
                                className="rounded-circle bg-white shadow-sm d-flex justify-content-center align-items-center mb-3"
                                style={{ width: 64, height: 64 }}
                            >
                                <ChatDots size={28} className="text-primary" />
                            </div>
                            <span className="fw-medium">Chưa có tin nhắn nào</span>
                            <small>Hãy gửi lời chào để bắt đầu cuộc trò chuyện</small>
                        </div>

                }
                <div ref={bottomRef}></div>
            </div>
            <div className="d-flex flex-column position-relative mt-auto">
                {/* File Preview */}
                {selectedFile.length > 0 && (
                    <div className="d-flex flex-row flex-wrap align-items-start gap-3 ms-3 py-2">
                        {selectedFile.map((file, i) => (
                            <FilePreviewItem
                                key={`${file.name}-${file.lastModified}-${i}`}
                                file={file}
                                onRemove={() => removeFile(i)}
                            />
                        ))}
                    </div>
                )}


                {/* Công cụ */}
                <div className="position-relative d-flex ms-3 py-2" style={{ width: "98%" }}>
                    {/* Icon trái */}
                    <input multiple ref={fileInputRef} className="d-none" type="file" onChange={handleFileChange} />
                    {loading ?
                        <div className="position-absolute start-0 top-50 translate-middle-y ms-3 d-flex">
                            <div className="spinner-border text-primary" role="status" style={{ width: 24, height: 24, borderWidth: 3 }}>
                                <span className="visually-hidden">Đang tải...</span>
                            </div>
                        </div>
                        :
                        <PlusLg className="position-absolute start-0 top-50 translate-middle-y ms-3" style={{ cursor: "pointer" }} size={24} onClick={() => fileInputRef.current?.click()} />
                    }
                    <input value={inputMessage} onPaste={handleOnPaste} onKeyDown={keyhandleMessage} onChange={(e) => setInputMessage(e.target.value)} className="form-control form-control-lg shadow" style={{ paddingLeft: "56px", paddingRight: "96px", fontSize: "16px" }} placeholder="Aa" />

                    {/* Icon phải */}
                    <div className="position-absolute end-0 top-50 translate-middle-y gap-2 me-3 d-flex align-items-center">
                        <button onClick={() => setEmoij(prev => !prev)} className="btn-profile btn border-0 d-inline-flex align-items-center justify-content-center p-2 rounded-3"
                            style={{ cursor: "pointer" }}>
                            <EmojiSmile size={24} />
                        </button>
                        {!hasContent ?
                            <button className="btn-profile btn border-0 d-inline-flex align-items-center justify-content-center rounded-3" onClick={() => sendIconLike("\u{1F44D}")}
                                style={{ cursor: "pointer" }}>
                                <HandThumbsUpFill className="text-warning" size={24} />
                            </button>
                            :
                            <button className="btn-profile btn border-0 d-inline-flex align-items-center justify-content-center rounded-3" onClick={() => sendMessage()}
                                style={{ cursor: "pointer" }}>
                                <img className="text-primary" src={send} alt="" width="24" height="24" style={{ objectFit: "cover" }} />
                            </button>
                        }

                    </div>

                </div>
                {showEmoji && (
                    <>
                        <div
                            className="position-fixed top-0 start-0 w-100 h-100"
                            style={{ zIndex: 1 }}
                            onMouseDown={(e) => e.preventDefault()}   // giữ focus ở ô nhập
                            onClick={() => setEmoij(false)}
                        />
                        <div className="position-absolute end-0 mb-5 bottom-0 me-2" style={{ zIndex: 2 }}>
                            <EmojiPicker onEmojiClick={handleEmojiPicker} />
                        </div>
                    </>
                )}

            </div>

        </div >
    );
}