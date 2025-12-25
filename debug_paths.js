import path from "path";
import fs from "fs";

const __dirname = path.resolve();
const staticPath = path.join(__dirname, "public/uploads");
const filePath = path.join(staticPath, "1766664472602-584227779.png");

console.log("CWD:", process.cwd());
console.log("Resolved __dirname:", __dirname);
console.log("Static Path:", staticPath);
console.log("File Path:", filePath);
console.log("File Exists:", fs.existsSync(filePath));
