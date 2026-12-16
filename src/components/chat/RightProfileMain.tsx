import { useState } from "react";
import { CaretDownFill, FileEarmarkText, Link45deg } from "react-bootstrap-icons";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { CLOUDINARY_PREFIX, isFile, metadataFile } from "../../model/EncodingEmoji";
import type { ChatMess } from "../../model/Message";
import * as linkify from "linkifyjs";
import { formatTime } from "../../model/formatTime";

const caretStyle = (open: boolean) => ({
    cursor: "pointer",
    transform: open ? "rotate(0deg)" : "rotate(-90deg)",
    transition: "transform 0.25s ease",
});

const titleClass = "flex-grow-1 mb-0 fs-6 fw-semibold";



export default function RightProfileMain() {
    const { isRoom, chatMess, chatRoom } = useSelector((root: RootState) => root.chat);
    const [showImage, setShowImage] = useState(false);
    const [showFile, setShowFile] = useState(false);
    const [showLink, setShowLink] = useState(false);

    const define: ChatMess[] = (isRoom ? chatRoom?.chatData : chatMess) ?? [];

    const [imageFilter, fileFilter] = [["img", "video"], ["file"]].map((types) =>
        define.filter((mess) => types.includes(isFile(mess.mes))).slice(0, 3)
    );
    const otherLink = Array.from(
        new Set(
            define
                .flatMap((item) => linkify.find(item.mes, "url").map((link) => link.value))
                .filter((url) => !CLOUDINARY_PREFIX.test(url))
        )
    ).slice(0, 3);

    const getHostname = (raw: string): string => {
        try {
            return new URL(raw).hostname || raw;
        } catch {
            return raw
                .replace(/^[a-z][a-z\d+.-]*:\/\//i, "")
                .split(/[/?#]/)[0];
        }
    };

    return (
        <div className="d-flex gap-3 mt-3 flex-column">
            <div className="w-100 opacity-25" style={{ height: '2px', backgroundColor: "#979393" }}></div>

            {/* Ảnh */}
            <div className="d-flex align-items-center px-3 user-select-none" onClick={() => setShowImage(prev => !prev)} style={{ cursor: "pointer" }}>
                <span className={titleClass}>Ảnh/Video</span>
                <CaretDownFill className="text-secondary small flex-shrink-0" style={caretStyle(showImage)} />
            </div>
            {showImage && <>
                {imageFilter.length > 0 ?
                    <>

                        <div className="d-flex flex-row gap-2 justify-content-center px-3">

                            {imageFilter?.map((item) => {
                                const isVideo = isFile(item.mes) === "video";

                                return (
                                    <a
                                        key={item.id}
                                        href={item.mes}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="image-thumb text-reset text-decoration-none rounded-3 overflow-hidden border"
                                        style={{ height: "76px", width: "76px" }}
                                    >
                                        {isVideo ? (
                                            <video src={item.mes} muted preload="metadata" width="100%" height="100%" style={{ objectFit: "cover" }} />
                                        ) : (
                                            <img src={item.mes} alt="" width="100%" height="100%" style={{ objectFit: "cover" }} />
                                        )}
                                    </a>
                                );
                            })}
                        </div>
                        {/* <div className="px-3">
                            <button className="btn btn-rightProfile border-0 bg-secondary-subtle fw-medium rounded-3 w-100">Xem tất cả</button>

                        </div> */}
                    </>

                    : <div className="small opacity-75 text-center">trống</div>
                }


            </>}

            <div className="w-100 opacity-25 bg-secondary" style={{ height: '2px' }}></div>

            {/* File */}

            <div className="d-flex align-items-center px-3 user-select-none" onClick={() => setShowFile(prev => !prev)} style={{ cursor: "pointer" }}>
                <h5 className={titleClass}>File</h5>
                <CaretDownFill className="text-secondary small flex-shrink-0" style={caretStyle(showFile)} />
            </div>
            {
                showFile && <>

                    {fileFilter.length > 0 ?
                        <>
                            <div className="d-flex flex-column gap-2 px-3">
                                {fileFilter?.map((item) => {
                                    const meta = metadataFile(item.mes);
                                    return (
                                        <a key={item.id} href={item.mes} rel="noreferrer" className="rounded-3 file-thumb text-reset text-decoration-none d-flex flex-row align-items-center gap-3  p-2">

                                            <div className="rounded-3 bg-secondary-subtle d-flex align-items-center flex-shrink-0 p-1">
                                                <FileEarmarkText size={28} />
                                            </div>
                                            <div className="d-flex flex-column " style={{ minWidth: 0 }}>
                                                <span className="text-truncate">{meta?.fileName}</span>
                                                <span className="small text-secondary">{meta?.sizeText} </span>
                                            </div>

                                            <span className="flex-grow-1 text-end small ">{formatTime(item.createAt)}</span>
                                        </a>
                                    )
                                })
                                }
                            </div>
                            {/* <div className="px-3">
                                <button className="btn btn-rightProfile border-0 bg-secondary-subtle fw-medium rounded-3 w-100">Xem tất cả</button>

                            </div> */}
                        </>
                        : <div className="small opacity-75 text-center">trống</div>
                    }

                </>
            }

            <div className="w-100 opacity-25 bg-secondary" style={{ height: '2px' }}></div>

            {/* Link */}
            <div className="d-flex align-items-center px-3 user-select-none" onClick={() => setShowLink(prev => !prev)} style={{ cursor: "pointer" }}>
                <h5 className={titleClass}>Link</h5>
                <CaretDownFill className="text-secondary small flex-shrink-0" style={caretStyle(showLink)} />
            </div>
            {
                showLink && <>
                    {otherLink.length > 0 ?
                        <>
                            <div className="d-flex flex-column gap-2 px-3">
                                {otherLink?.map((item) => {

                                    return (
                                        <a href={item} rel="noreferrer" target="_blank" className="file-thumb  p-2 rounded-3 text-reset text-decoration-none d-flex flex-row align-items-center gap-3">
                                            <div className="rounded-3 bg-secondary-subtle d-flex align-items-center flex-shrink-0">

                                                <Link45deg size={28} />

                                            </div>
                                            <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                                                <span className="text-truncate">{getHostname(item)}</span>
                                                <span className="text-truncate text-primary">{item}</span>
                                            </div>
                                        </a>
                                    )
                                }
                                )
                                }
                            </div>
                            {/* <div className="px-3">
                                <button className="btn btn-rightProfile border-0 bg-secondary-subtle fw-medium rounded-3 w-100">Xem tất cả</button>
                            </div> */}
                        </>

                        : <div className="small opacity-75 text-center">trống</div>
                    }


                </>
            }
        </div >
    );
}