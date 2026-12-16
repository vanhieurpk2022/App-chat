import { FileEarmarkPlay, FileEarmarkText } from "react-bootstrap-icons";
import Highlighter from "react-highlight-words";
import { tokenize } from "linkifyjs";
import { isFile } from "../../model/EncodingEmoji";

interface MessageContentProps {
    text: string;
    onLoad?: () => void;
    keyword?: string;
}

export default function MessageContent({ text, onLoad, keyword }: MessageContentProps) {
    const [cleanUrl, hash] = text.split("#");
    const checkFile = isFile(text);

    if (checkFile === "img") {
        return (
            <a href={text} target="_blank" rel="noreferrer">
                <img src={text} alt="" loading="lazy" onLoad={onLoad} className="d-block rounded-2" style={{ maxWidth: "100%", maxHeight: 300, objectFit: "cover" }} />
            </a>
        );
    }

    if (checkFile === "file" || checkFile === "video") {
        const params = new URLSearchParams(hash);
        const fileName = params.get("name") || decodeURIComponent(cleanUrl.split("/").pop() ?? cleanUrl);

        return (checkFile === "file" ? <a href={text} target="_blank" rel="noreferrer" className="d-flex flex-column align-items-center gap-2 text-decoration-none">
            <div className="d-flex flex-column align-items-center" style={{ width: 150 }}>
                <FileEarmarkText size={64} />
                <span className="small text-center text-truncate w-100" title={fileName}>
                    {fileName}
                </span>
            </div>
        </a> : checkFile === "video" ?
            <div className="card overflow-hidden rounded-3" style={{ width: 280, maxWidth: "100%" }}>
                <video
                    src={text}
                    controls
                    preload="metadata"
                    className="w-100 bg-black"
                    style={{ aspectRatio: "16 / 9" }}
                />
                <a href={text} target="_blank" rel="noreferrer"
                    className="d-flex align-items-center gap-2 p-2 text-reset text-decoration-none">
                    <FileEarmarkPlay size={24} className="flex-shrink-0" />
                    <span className="small text-truncate flex-grow-1" title={fileName}>{fileName}</span>
                </a>
            </div>
            :
            ""
        )

    }

    const renderHighlight = (content: string) => {
        if (!keyword) return content;
        return (
            <Highlighter
                highlightTag="span"
                highlightClassName="bg-warning-subtle text-dark fw-bold px-1 rounded"
                searchWords={[keyword]}
                autoEscape
                textToHighlight={content}
            />
        );
    };

    const tokens = tokenize(text);
    return (
        <>
            {tokens.map((token, index) => {
                const content = token.toString();
                if (token.isLink) {
                    return (
                        <a
                            key={index}
                            href={token.toHref()}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary text-decoration-none"
                        >
                            {renderHighlight(content)}
                        </a>
                    );
                }
                return <span key={index}>{renderHighlight(content)}</span>;
            })}
        </>
    );
}
