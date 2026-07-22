import dotenv from 'dotenv';
dotenv.config()
// console.log("HAS KEY?", "GEMINI_API_KEY" in process.env);
// console.log("KEY VALUE:", process.env.GEMINI_API_KEY);
import connectDB from './src/db/db.js';

import { app, allowedOrigins } from './app.js';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { socketAuthMiddleware } from './src/middleware/socketMiddleware.js';
import {socketHandler} from './src/socket/socketHandler.js'

const server =createServer(app);
 const io= new Server(server,{
    cors: {
        origin:      allowedOrigins,
        methods:     ['GET', 'POST'],
        credentials: true
    }
 });

io.use(socketAuthMiddleware);

socketHandler(io);
connectDB()
.then(()=>{
    server.listen(process.env.PORT,()=>{
    console.log(`Example app listening at   ${process.env.PORT}`)
})
})

export {io}
