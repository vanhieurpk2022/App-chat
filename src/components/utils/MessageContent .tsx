import { FileEarmarkText } from "react-bootstrap-icons";
import Highlighter from "react-highlight-words";
import { isFile } from "../../model/EncodingEmoji";

interface MessageContentProps {
    text: string,
    onLoad?: () => void;
    keyword?: string;
}

export default function MessageContent({ text, onLoad, keyword }: MessageContentProps) {
    const [cleanUrl, hash] = text.split("#");
    const checkFile = isFile(text);

    if (checkFile === "img") {
        return (
            <a href={text} target="_blank" rel="noreferrer" >
                <img src={text} alt="" loading="lazy" onLoad={onLoad} className="d-block rounded-2" style={{ maxWidth: "100%", maxHeight: 300, objectFit: "cover" }}
                />
            </a>
        );
    }

    if (checkFile === "file" || checkFile === "video") {
        // file khác (pdf, docx, ...)
        const params = new URLSearchParams(hash);
        const fileName = params.get("name") || decodeURIComponent(cleanUrl.split("/").pop() ?? cleanUrl);
        return (
            <a href={text} target="_blank" rel="noreferrer" className="d-flex flex-column align-items-center gap-2 text-decoration-none" >
                <div className="d-flex flex-column align-items-center" style={{ width: 150 }}>
                    <FileEarmarkText size={64} />
                    <span className="small text-center text-truncate w-100" title={fileName}>
                        {fileName}
                    </span>
                </div>
            </a>
        );
    }

    if (keyword) {
        return <>
            {
                <Highlighter
                    highlightTag="span"
                    highlightClassName="bg-warning-subtle text-dark fw-bold px-1 rounded"
                    searchWords={[keyword]}
                    autoEscape
                    textToHighlight={text}
                />
            }
        </>
    }
    return <>{text} </>;
}