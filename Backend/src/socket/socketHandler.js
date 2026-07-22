import Message from '../models/Messages.js';
import Buddy   from '../models/Buddy.js';

const onlineUsers = new Map();

const socketHandler = (io) => {  
    io.on('connection', (socket) => {
        const userId = socket.user._id.toString();

        if (!onlineUsers.has(userId)) {
            onlineUsers.set(userId, new Set());
        }

        onlineUsers.get(userId).add(socket.id);
        console.log('User Connected:', userId);

        // join room
        socket.on('joinRoom', ({ buddyId }) => {  
            const roomId = [userId, buddyId].sort().join('_');
            socket.join(roomId);
            console.log(`${userId} joined room: ${roomId}`);
        });

        // send message
        socket.on('sendMessage', async ({ receiverId, content }, callback) => {
            try {
               
                if (!content?.trim()) {
                    callback?.({ success: false, message: 'Message cannot be empty' });
                    return;
                }

                const roomId = [userId, receiverId].sort().join('_');
                socket.join(roomId);

                
                const buddyExists = await Buddy.findOne({
                    status: 'accepted',
                    $or: [
                        { requester: userId,     receiver: receiverId },
                        { requester: receiverId, receiver: userId }
                    ]
                });

                if (!buddyExists) {
                    socket.emit('chatError', { message: 'You are not buddies' });
                    callback?.({ success: false, message: 'You are not buddies' });
                    return;
                }

                const message = await Message.create({
                    sender:   userId,
                    receiver: receiverId,
                    content:  content.trim(),
                    roomId
                });

                io.to(roomId).emit('receiveMessage', message);
                callback?.({ success: true, message });

                const receiverSockets = onlineUsers.get(receiverId);
                if (!receiverSockets?.size) {
                    console.log(`${receiverId} is offline — message saved to DB`);
                }

            } catch (error) {
                socket.emit('chatError', { message: error.message });
                callback?.({ success: false, message: error.message });
            }
        });

        // typing
        socket.on('typing', ({ receiverId }) => {
            const receiverSockets = onlineUsers.get(receiverId);
            if (receiverSockets?.size) {
                receiverSockets.forEach((socketId) => {
                    io.to(socketId).emit('userTyping', { userId });
                });
            }
        });

        // stop typing
        socket.on('stopTyping', ({ receiverId }) => {
            const receiverSockets = onlineUsers.get(receiverId);
            if (receiverSockets?.size) {
                receiverSockets.forEach((socketId) => {
                    io.to(socketId).emit('userStopTyping', { userId });
                });
            }
        });

        socket.on('messagesSeen', ({ buddyId }) => {
            const buddySockets = onlineUsers.get(buddyId);

            if (buddySockets?.size) {
                buddySockets.forEach((socketId) => {
                    io.to(socketId).emit('messagesSeen', { seenBy: userId });
                });
            }
        });

        // disconnect
        socket.on('disconnect', () => {
            const userSockets = onlineUsers.get(userId);

            if (userSockets) {
                userSockets.delete(socket.id);

                if (userSockets.size === 0) {
                    onlineUsers.delete(userId);
                }
            }

            console.log('User disconnected:', userId);
        });
    });
};

export { socketHandler };
