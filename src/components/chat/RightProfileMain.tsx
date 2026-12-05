import { useMemo, useState } from "react";
import { CaretDownFill, FileEarmarkText, Link45deg } from "react-bootstrap-icons";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { decodeEmoji, isFile } from "../../model/EncodingEmoji";

const caretStyle = (open: boolean) => ({
    cursor: "pointer",
    transform: open ? "rotate(0deg)" : "rotate(-90deg)",
    transition: "transform 0.25s ease",
});

const titleClass = "flex-grow-1 mb-0 fs-6 fw-semibold";
const URL_REGEX = /https?:\/\/\S+/i;

export default function RightProfileMain() {
    const [showImage, setShowImage] = useState(false);
    const [showFile, setShowFile] = useState(false);
    const [showLink, setShowLink] = useState(false);
    const [showAllImages, setShowAllImages] = useState(false);
    const [showAllFiles, setShowAllFiles] = useState(false);
    const [showAllLinks, setShowAllLinks] = useState(false);

    const { isRoom, chatRoom, chatMess } = useSelector((s: RootState) => s.chat);

    const { images, files, links } = useMemo(() => {
        const rawList = isRoom ? (chatRoom?.chatData ?? []) : (chatMess ?? []);
        const imgs: string[] = [];
        const fls: { url: string; name: string; kind: string }[] = [];
        const lnks: string[] = [];

        for (const item of rawList) {
            const content = decodeEmoji(item.mes ?? "").trim();
            if (!URL_REGEX.test(content)) continue;

            const mediaKind = isFile(content);
            if (mediaKind === "img") {
                imgs.push(content);
            } else if (mediaKind === "file" || mediaKind === "video") {
                const fileName = decodeURIComponent(content.split("/").pop()?.split("?")[0] || "Tệp đính kèm");
                fls.push({ url: content, name: fileName, kind: mediaKind });
            } else {
                lnks.push(content);
            }
        }

        return { images: imgs, files: fls, links: lnks };
    }, [isRoom, chatRoom, chatMess]);

    const visibleImages = showAllImages ? images : images.slice(0, 3);
    const visibleFiles = showAllFiles ? files : files.slice(0, 3);
    const visibleLinks = showAllLinks ? links : links.slice(0, 3);

    return (
        <div className="d-flex gap-3 flex-column">
            <div
                className="d-flex align-items-center px-3"
                onClick={() => setShowImage((prev) => !prev)}
                style={{ cursor: "pointer" }}
            >
                <span className={titleClass}>Ảnh ({images.length})</span>
                <CaretDownFill className="text-secondary small flex-shrink-0" style={caretStyle(showImage)} />
            </div>
            {showImage && (
                <>
                    {visibleImages.length > 0 ? (
                        <div className="row g-2 px-3">
                            {visibleImages.map((imgSrc, idx) => (
                                <div key={`${imgSrc}-${idx}`} className="col-4">
                                    <a
                                        href={imgSrc}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="d-block rounded-3 overflow-hidden border"
                                        style={{ aspectRatio: "1 / 1" }}
                                    >
                                        <img
                                            src={imgSrc}
                                            width="100%"
                                            height="100%"
                                            style={{ objectFit: "cover" }}
                                            alt={`Ảnh ${idx + 1}`}
                                        />
                                    </a>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="px-3 small text-secondary">Chưa có ảnh nào được chia sẻ.</div>
                    )}
                    {images.length > 3 && (
                        <div className="d-flex justify-content-center px-3">
                            <button
                                type="button"
                                onClick={() => setShowAllImages((prev) => !prev)}
                                className="btn btn-light border-0 bg-secondary-subtle fw-medium rounded-3 w-100"
                            >
                                {showAllImages ? "Thu gọn" : `Xem tất cả (${images.length})`}
                            </button>
                        </div>
                    )}
                </>
            )}

            <div
                className="d-flex align-items-center px-3"
                onClick={() => setShowFile((prev) => !prev)}
                style={{ cursor: "pointer" }}
            >
                <h5 className={titleClass}>File ({files.length})</h5>
                <CaretDownFill className="text-secondary small flex-shrink-0" style={caretStyle(showFile)} />
            </div>
            {showFile && (
                <>
                    {visibleFiles.length > 0 ? (
                        <div className="d-flex flex-column gap-2 px-3">
                            {visibleFiles.map((f, idx) => (
                                <a
                                    key={`${f.url}-${idx}`}
                                    href={f.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="d-flex flex-row align-items-center gap-3 text-decoration-none text-reset rounded-2 p-1 btn-custom"
                                >
                                    <div className="rounded-3 bg-secondary-subtle d-flex align-items-center p-2 flex-shrink-0">
                                        <FileEarmarkText size={24} />
                                    </div>
                                    <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                                        <span className="text-truncate small fw-medium">{f.name}</span>
                                        <span className="small text-secondary text-uppercase">{f.kind}</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <div className="px-3 small text-secondary">Chưa có file nào được chia sẻ.</div>
                    )}
                    {files.length > 3 && (
                        <div className="px-3">
                            <button
                                type="button"
                                onClick={() => setShowAllFiles((prev) => !prev)}
                                className="btn btn-light border-0 bg-secondary-subtle fw-medium rounded-3 w-100"
                            >
                                {showAllFiles ? "Thu gọn" : `Xem tất cả (${files.length})`}
                            </button>
                        </div>
                    )}
                </>
            )}

            <div
                className="d-flex align-items-center px-3"
                onClick={() => setShowLink((prev) => !prev)}
                style={{ cursor: "pointer" }}
            >
                <h5 className={titleClass}>Link ({links.length})</h5>
                <CaretDownFill className="text-secondary small flex-shrink-0" style={caretStyle(showLink)} />
            </div>
            {showLink && (
                <>
                    {visibleLinks.length > 0 ? (
                        <div className="d-flex flex-column gap-2 px-3">
                            {visibleLinks.map((lnk, idx) => (
                                <a
                                    key={`${lnk}-${idx}`}
                                    href={lnk}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="d-flex flex-row align-items-center gap-3 text-decoration-none text-reset rounded-2 p-1 btn-custom"
                                >
                                    <div className="rounded-3 bg-secondary-subtle d-flex align-items-center p-2 flex-shrink-0">
                                        <Link45deg size={24} />
                                    </div>
                                    <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                                        <span className="text-truncate small text-primary">{lnk}</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <div className="px-3 small text-secondary">Chưa có liên kết nào được chia sẻ.</div>
                    )}
                    {links.length > 3 && (
                        <div className="px-3">
                            <button
                                type="button"
                                onClick={() => setShowAllLinks((prev) => !prev)}
                                className="btn btn-light border-0 bg-secondary-subtle fw-medium rounded-3 w-100"
                            >
                                {showAllLinks ? "Thu gọn" : `Xem tất cả (${links.length})`}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}