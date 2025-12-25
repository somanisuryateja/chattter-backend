# Chatter Backend

Real-time chat backend powered by Node.js, Express, Socket.io, and MongoDB.

## Features

- 🔐 JWT Authentication
- 💬 Real-time messaging with Socket.io
- 📞 WebRTC signaling for voice/video calls
- 🖼️ Image uploads with Cloudinary
- 👥 Online user tracking

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose)
- **Real-time:** Socket.io
- **Authentication:** JWT + bcrypt
- **Image Storage:** Cloudinary

## Setup

1. Clone the repository
```bash
git clone https://github.com/somanisuryateja/chattter-backend.git
cd chattter-backend
```

2. Install dependencies
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`)
```bash
cp .env.example .env
```

4. Configure environment variables:
```env
PORT=5001
NODE_ENV=production
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=https://your-frontend-domain.com
```

5. Run the server
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/check` - Check authentication
- `PUT /api/auth/update-profile` - Update user profile

### Messages
- `GET /api/messages/users` - Get all users for sidebar
- `GET /api/messages/:id` - Get messages with a user
- `POST /api/messages/send/:id` - Send message to user

## Socket Events

### Client → Server
- `callUser` - Initiate a call
- `answerCall` - Answer incoming call
- `rejectCall` - Reject incoming call
- `endCall` - End active call
- `iceCandidate` - Send ICE candidate (WebRTC)
- `typing` / `stopTyping` - Typing indicators
- `messageDelivered` / `messagesRead` - Read receipts

### Server → Client
- `getOnlineUsers` - List of online users
- `newMessage` - New message received
- `callUser` - Incoming call
- `callAccepted` / `callRejected` / `callEnded` - Call status updates
- `iceCandidate` - ICE candidate received

## Deployment

### Render
1. Create new Web Service
2. Connect GitHub repository
3. Set environment variables
4. Build command: `npm install`
5. Start command: `npm start`

### Railway
1. Create new project
2. Connect GitHub repository
3. Add environment variables
4. Deploy automatically

## License

MIT
