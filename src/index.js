import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";

import { connectDB } from "./lib/db.js";
import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.routes.js";
import { app, server } from "./lib/socket.js";

dotenv.config();

const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

app.use(express.json({ limit: "50mb" })); // Increase limit for base64 images
app.use(cookieParser());

// CORS configuration
const corsOptions = {
    origin: process.env.NODE_ENV === "production"
        ? process.env.CLIENT_URL || true  // Use CLIENT_URL if set, else allow all
        : true,  // Allow any origin in development
    credentials: true,
};
app.use(cors(corsOptions));

// Debug middleware for uploads
app.use("/uploads", (req, res, next) => {
    console.log("Request for upload:", req.path);
    next();
});

// Static mapping for uploaded files
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../frontend/dist")));

    app.get("*", (req, res) => {
        res.sendFile(path.join(__dirname, "../frontend/dist", "index.html"));
    });
}

// Temporary Debug Route
import { getSocketDebug } from "./lib/socket.js";
app.get("/debug/sockets", (req, res) => {
    res.json(getSocketDebug());
});

server.listen(PORT, () => {
    console.log("server is running on PORT:" + PORT);
    console.log("Serving static files from:", path.join(__dirname, "public/uploads"));
    connectDB();
});
