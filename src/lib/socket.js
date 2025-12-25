import { Server } from "socket.io";
import http from "http";
import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: process.env.NODE_ENV === "production"
            ? process.env.CLIENT_URL || "*"
            : "*",
        credentials: true,
    },
});

// Map to store which rooms (userIds) have active sockets
const userSocketMap = {}; // {userId: [socketId1, socketId2]}

export function getReceiverSocketId(userId) {
    // This is now less relevant with rooms, but we return the first socket ID for backward compatibility 
    // or checks. However, emitting should be done to rooms.
    // If controllers need to emit to a specific socket, they should update to emit to room `userId`.
    // But for now, we return null if no sockets, or one socket ID if needed.
    // Actually, let's keep it null safe.
    if (!userSocketMap[userId] || userSocketMap[userId].length === 0) return null;
    return userSocketMap[userId][0];
}

io.on("connection", (socket) => {
    console.log("A user connected", socket.id);

    const userId = socket.handshake.query.userId;
    if (userId) {
        if (!userSocketMap[userId]) userSocketMap[userId] = [];
        userSocketMap[userId].push(socket.id);

        // JOIN THE ROOM for this user
        socket.join(userId);
        console.log("User joined room:", userId, "Socket ID:", socket.id);
    }

    // io.emit() is used to send events to all the connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("typing", ({ receiverId }) => {
        io.to(receiverId).emit("typing", { senderId: userId });
    });

    socket.on("stopTyping", ({ receiverId }) => {
        io.to(receiverId).emit("stopTyping", { senderId: userId });
    });

    socket.on("messageDelivered", ({ messageId, senderId }) => {
        io.to(senderId).emit("messageDelivered", { messageId });
    });

    socket.on("disconnect", () => {
        // console.log("A user disconnected", socket.id);
        if (userId && userSocketMap[userId]) {
            userSocketMap[userId] = userSocketMap[userId].filter(id => id !== socket.id);
            if (userSocketMap[userId].length === 0) {
                delete userSocketMap[userId];
            }
        }
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });

    // Call events - Broadcast to all of user's devices
    socket.on("callUser", ({ userToCall, signalData, from, name, profilePic, callType }) => {
        io.to(userToCall).emit("callUser", { signal: signalData, from, name, profilePic, callType });
    });

    socket.on("answerCall", (data) => {
        io.to(data.to).emit("callAccepted", data.signal);
    });

    socket.on("rejectCall", (data) => {
        io.to(data.to).emit("callRejected");
    });

    socket.on("endCall", (data) => {
        io.to(data.to).emit("callEnded");
    });

    socket.on("iceCandidate", ({ to, candidate }) => {
        io.to(to).emit("iceCandidate", candidate);
    });
});

export function getSocketDebug() {
    return userSocketMap;
}

export { io, app, server };
