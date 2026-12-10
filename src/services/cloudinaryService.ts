import { Cloudinary, type UploadResult } from "../model/Cloudinary";

const cloudinary = new Cloudinary();

export interface MetaDataFile {
    fileSize: number;
    format?: string;
    width?: number;
    height?: number;
    fileName?: string;
}

export const cloudinaryService = {
    upload: (file: File): Promise<UploadResult> => cloudinary.upload(file),
}
