const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200D|\uFE0F|\s)+$/u;
const CLOUDINARY_PREFIX = /^https:\/\/res\.cloudinary\.com(\/|$)/i;

export function encodeEmoji(text: string): string {
    return text.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, (char) => {
        return `&#${char.codePointAt(0)};`;
    });
}

// Chuyển ngược lại &#128077; thành emoji 👍 để hiển thị lên màn hình
export function decodeEmoji(text: string): string {
    return text.replace(/&#(\d+);/g, (_, code) => {
        return String.fromCodePoint(Number(code));
    });
}

export const isEmojiOnly = (text: string): boolean => EMOJI_ONLY.test(text.trim());

export const checkIsFile = (text: string): string => {
    const imageExts = [".png", ".jpg", ".jpeg", ".gif", ".webp"];
    const videoExts = [".mp4", ".mov", ".webm"];
    if (CLOUDINARY_PREFIX.test(text)) {
        const cleanUrl = text.trim().split("#")[0].toLowerCase();
        if (imageExts.some((ext) => cleanUrl.endsWith(ext))) {
            return "Gửi một hình ảnh";
        }
        if (videoExts.some((ext) => cleanUrl.endsWith(ext))) {
            return "Gửi một video";
        }
        return "Gửi một tệp đính kèm";
    }
    return text;
};

export const isFile = (text: string): string => {
    const clean = text.trim().split("#")[0]; // bỏ phần metadata
    if (/\s/.test(clean)) return "";         // có khoảng trắng thì là chữ thường, không phải link thuần

    if (CLOUDINARY_PREFIX.test(clean)) {
        if (clean.includes("/image/upload/")) return "img";
        if (clean.includes("/video/upload/")) return "video";
        return "file"; // /raw/upload/
    }
    if (clean.startsWith("https://")) return "link";
    return "";
};

export const isUrl = (text: string): boolean => {
    if (CLOUDINARY_PREFIX.test(text)) {
        return true;
    }
    return false;
}

export const metadataFile = (link: string) => {
    if (!link) return;
    const [cleanUrl, hash] = link.trim().split("#");
    const params = new URLSearchParams(hash);
    const fileName = params.get("name");
    const bytes = Number(params.get("size") ?? 0);
    const sizeText = bytes >= 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
        : `${(bytes / 1024).toFixed(1)} KB`;

    return { fileName, sizeText }
}