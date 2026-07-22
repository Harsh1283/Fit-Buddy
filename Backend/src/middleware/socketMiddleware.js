import jwt  from 'jsonwebtoken';
import User from '../models/User.js';

const socketAuthMiddleware = async (socket, next) => {
    try {
        const token =
            socket.handshake.auth?.token ||
            socket.handshake.headers?.token ||   // ✅ added
            socket.handshake.headers?.authorization?.replace('Bearer ', '');

        if (!token) {
            return next(new Error('Unauthorized request — no token'));
        }

        const decodeToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decodeToken._id)
            .select('-password -refreshToken');

        if (!user) {
            return next(new Error('Invalid access token'));
        }

        socket.user = user;
        next();

    } catch (error) {
        return next(new Error(error?.message || 'Authentication failed'));
    }
};

export { socketAuthMiddleware };