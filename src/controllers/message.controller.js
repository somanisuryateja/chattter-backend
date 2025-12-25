import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import { saveBase64Image } from "../lib/file_upload.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;
        const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password").lean();

        // For each user, get the last message and unread count
        const usersWithMessageInfo = await Promise.all(
            filteredUsers.map(async (user) => {
                // Get last message between logged in user and this user
                const lastMessage = await Message.findOne({
                    $or: [
                        { senderId: loggedInUserId, receiverId: user._id },
                        { senderId: user._id, receiverId: loggedInUserId },
                    ],
                })
                    .sort({ createdAt: -1 })
                    .select("_id text image senderId createdAt")
                    .lean();

                // Get unread count (messages sent by this user to me that are not read)
                const unreadCount = await Message.countDocuments({
                    senderId: user._id,
                    receiverId: loggedInUserId,
                    status: { $ne: "read" },
                });

                return {
                    ...user,
                    lastMessage: lastMessage || null,
                    unreadCount,
                };
            })
        );

        // Sort users by last message time (most recent first)
        usersWithMessageInfo.sort((a, b) => {
            const aTime = a.lastMessage?.createdAt || 0;
            const bTime = b.lastMessage?.createdAt || 0;
            return new Date(bTime) - new Date(aTime);
        });

        res.status(200).json(usersWithMessageInfo);
    } catch (error) {
        console.error("Error in getUsersForSidebar: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { id: userToChatId } = req.params;
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: userToChatId },
                { senderId: userToChatId, receiverId: myId },
            ],
        });

        res.status(200).json(messages);
    } catch (error) {
        console.log("Error in getMessages controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const { id: receiverId } = req.params;
        const senderId = req.user._id;

        let imageUrl;
        if (image) {
            try {
                const localPath = saveBase64Image(image);
                imageUrl = localPath;
            } catch (e) {
                console.log("Failed to save image locally", e);
                return res.status(500).json({ message: "Failed to upload image" });
            }
        }

        const newMessage = new Message({
            senderId,
            receiverId,
            text,
            image: imageUrl,
        });

        await newMessage.save();

        // Emit to Receiver (all devices)
        console.log("Emitting newMessage to receiver:", receiverId, "Data:", newMessage._id);
        io.to(receiverId).emit("newMessage", newMessage);

        // Emit to Sender (other devices for sync)
        io.to(senderId).emit("newMessage", newMessage);

        res.status(201).json(newMessage);
    } catch (error) {
        console.log("Error in sendMessage controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

// New controller to mark messages as read
export const markMessagesAsRead = async (req, res) => {
    try {
        const { id: senderId } = req.params; // The person who sent the messages (and we are reading them)
        const myId = req.user._id;

        await Message.updateMany(
            { senderId: senderId, receiverId: myId, status: { $ne: "read" } },
            { $set: { status: "read" } }
        );

        // Notify the sender that I have read their messages
        // Emit to the sender's room so all their devices see the 'read' status update
        io.to(senderId).emit("messagesRead", { by: myId });

        res.status(200).json({ success: true });
    } catch (error) {
        console.log("Error in markMessagesAsRead: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const clearChat = async (req, res) => {
    try {
        const { id: userToChatId } = req.params;
        const myId = req.user._id;

        await Message.deleteMany({
            $or: [
                { senderId: myId, receiverId: userToChatId },
                { senderId: userToChatId, receiverId: myId },
            ],
        });

        res.status(200).json({ message: "Chat cleared successfully" });
    } catch (error) {
        console.log("Error in clearChat controller: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};
