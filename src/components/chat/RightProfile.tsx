import { Bell, ChevronLeft, ExclamationTriangle, People, Person, PersonAdd, Trash } from "react-bootstrap-icons";
import RightProfileMain from "./RightProfileMain";
import "../../css/RightProfile.css"
import { ShowMember } from "../utils/ShowMember";
import { useEffect, useState } from "react";
import type { ChatPeopleFormat } from "../../model/Message";

interface RightProfile {
    isRoom: boolean;
    countNumber?: number;
    title: string;
    chatRoom?: ChatPeopleFormat | null;
    roomImg: string;
    userImg: string;
    onSearchMsg: boolean;
    onChangeModal: () => void,
    onComfirm: () => void,
    onShowModal: boolean;
}

export default function RightProfile({ isRoom, countNumber = 0, title, chatRoom, roomImg, userImg, onChangeModal, onComfirm, onShowModal }: RightProfile) {
    const [showMember, setShowMember] = useState(false);

    const handleShowMember = () => {
        setShowMember(true)
    }

    return (
        <div className="d-flex flex-column h-100 bg-white">
            <div className="d-flex flex-row align-items-center border-bottom p-1">
                {
                    showMember && isRoom ? <>
                        <div onClick={() => setShowMember(false)} className="btn btn-custom">
                            <ChevronLeft size={24} />
                        </div>

                        <span className="m-auto fw-semibold fs-5 d-flex align-items-center justify-content-center" style={{ height: 76 }}>
                            Thành viên
                        </span>
                    </>
                        :
                        <span className="m-auto fw-semibold fs-5 d-flex align-items-center justify-content-center" style={{ height: 76 }}>
                            Thông tin liên hệ
                        </span>
                }

            </div>
            <div className="">
                {showMember ?
                    <ShowMember chatRoom={chatRoom} />
                    :
                    <div className="flex-grow-1 overflow-auto pb-3" style={{ minHeight: 0 }}>
                        {/* Header */}
                        <div >
                            <div className="d-flex flex-column align-items-center justify-content-center pt-4">
                                <div className="rounded-circle overflow-hidden shadow-sm mb-3 flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: "100px", height: "100px", backgroundColor: "#F0F3EC" }}>
                                    <img src={isRoom ? roomImg : userImg} width={"56"} height={"56"} style={{ objectFit: "cover" }} alt="" />
                                </div>
                                <span className="fs-4 fw-semibold text-break text-center px-2">{title}</span>
                                <span className="small">{isRoom ? "Cộng đồng" : ""}</span>

                                <div className="d-flex flex-row justify-content-center mt-4 gap-2">
                                    <div className="d-flex flex-column align-items-center gap-2 text-center" style={{ width: "80px" }}>
                                        <button className="icon-button rounded-circle btn border-0 bg-secondary-subtle d-inline-flex align-items-center justify-content-center p-0 flex-shrink-0"
                                            style={{ cursor: "pointer", width: 48, height: 48 }}>
                                            <Person size={"20"} />
                                        </button>
                                        <span className="text-secondary" style={{ fontSize: "0.8rem", lineHeight: 1.2 }}>Hồ sơ</span>
                                    </div>

                                    <div className="d-flex flex-column align-items-center gap-2 text-center" style={{ width: "80px" }}>
                                        <button className="icon-button rounded-circle btn border-0 bg-secondary-subtle d-inline-flex align-items-center justify-content-center p-0 flex-shrink-0"
                                            style={{ cursor: "pointer", width: 48, height: 48 }}>
                                            <Bell size={"20"} />
                                        </button>
                                        <span className="text-secondary" style={{ fontSize: "0.8rem", lineHeight: 1.2 }}>Thông báo</span>
                                    </div>

                                    <div className="d-flex flex-column align-items-center gap-2 text-center" style={{ width: "80px" }}>
                                        <button className="icon-button rounded-circle btn border-0 bg-secondary-subtle d-inline-flex align-items-center justify-content-center p-0 flex-shrink-0"
                                            style={{ cursor: "pointer", width: 48, height: 48 }}>
                                            <PersonAdd size={"20"} />
                                        </button>
                                        <span className="text-secondary" style={{ fontSize: "0.8rem", lineHeight: 1.2 }}>Tạo nhóm trò chuyện</span>
                                    </div>

                                </div>

                            </div>
                        </div >


                        {isRoom &&
                            <>

                                <div className="w-100 mt-3 mb-3 opacity-25 bg-secondary" style={{ height: '7px' }}></div>

                                <div className="d-flex flex-column mb-3">
                                    <span className="px-3 mb-1 fs-6 fw-semibold">Thành viên</span>
                                    <button onClick={() => handleShowMember()} className="btn btn-custom border-0 rounded-3 d-flex flex-row gap-3 px-3 py-2 align-items-center">
                                        <People size={20} className="flex-shrink-0" />
                                        <span>{countNumber} thành viên</span>
                                    </button>
                                </div>
                            </>
                        }

                        {/* đổ userList thành viên có trong nhóm */}
                        <RightProfileMain />

                        {/* Thao tác */}

                        {isRoom ?
                            <>

                                <div className="w-100 mt-3 mb-3 opacity-25 bg-secondary" style={{ height: '7px' }}></div>

                                <button className="btn-custom btn border-0 rounded-3 text-start text-danger d-flex align-items-center gap-3 px-3 py-2 w-100" onClick={onChangeModal}>
                                    <Trash size={20} className="flex-shrink-0" />
                                    <span className="fs-6 fw-normal">Rời phòng</span>

                                </button>
                            </>
                            : ""}


                    </div>
                }

            </div>
            {onShowModal &&
                <>
                    <div className="modal fade show d-block" tabIndex={-1} onClick={onChangeModal}>
                        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-content border-0 shadow-lg rounded-4 p-2">
                                <div className="modal-header border-0 pb-0">
                                    <h5 className="modal-title fw-bold">Xác nhận rời phòng</h5>
                                    <button type="button" className="btn-close" aria-label="Close" onClick={onChangeModal} />
                                </div>

                                <div className="modal-body">
                                    <p className="text-secondary mb-3">Bạn chắc chắn muốn rời phòng này?</p>
                                </div>

                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-danger px-4 rounded-3 fw-semibold" onClick={onComfirm}> Rời phòng</button>
                                    <button type="button" className="btn btn-light px-4 rounded-3 fw-semibold" onClick={onChangeModal}>  Quay lại</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="modal-backdrop fade show opacity-25" />
                </>
            }

        </div >
    );
}