import fs from "fs";
import path from "path";

export const saveBase64Image = (base64String) => {
    // matches: [0]: full match, [1]: mime type, [2]: data
    const matches = base64String.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);

    if (!matches || matches.length !== 3) {
        throw new Error("Invalid base64 string");
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, "base64");

    // Determine extension
    let extension = "png";
    if (mimeType === "image/jpeg") extension = "jpg";
    else if (mimeType === "image/gif") extension = "gif";

    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.${extension}`;

    // Ensure directory exists
    const uploadDir = path.join(process.cwd(), "public/uploads");
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filepath = path.join(uploadDir, filename);
    fs.writeFileSync(filepath, buffer);

    return `/uploads/${filename}`;
};
