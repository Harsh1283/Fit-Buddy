import express from 'express'
import authRouter from  './src/routes/authRoutes.js'
import mealRouter from './src/routes/mealRoutes.js'
import buddyRouter from './src/routes/buddyRoutes.js'
import photoRouter from './src/routes/photoRoutes.js'
import exerciseRouter from './src/routes/exerciseRoutes.js'
import workoutRouter from './src/routes/workoutRoutes.js'
import summaryRoutes from './src/routes/summaryRoutes.js'
import chatRouter from './src/routes/chatRoutes.js'
import cookieParser from "cookie-parser";
import { ApiError } from './src/utils/ApiError.js';
import cors from 'cors'
import dotenv from 'dotenv';

dotenv.config();

const app=express();
const allowedOrigins = [
	process.env.CLIENT_URL,
	"http://localhost:5173",
	"http://127.0.0.1:5173"
].filter(Boolean);

app.use(cors({
	origin:allowedOrigins,
	credentials:true
}))


app.use(express.json());
app.use(cookieParser());
//routes
app.use("/api/v1/auth",authRouter)
app.use("/api/v1/meal",mealRouter)
app.use("/api/v1/buddy",buddyRouter)
app.use("/api/v1/photo",photoRouter)
app.use("/api/v1/exercise",exerciseRouter)
app.use("/api/v1/workout",workoutRouter)
app.use('/api/v1/summary', summaryRoutes)
app.use('/api/v1/chat', chatRouter)

app.use((req, res, next) => {
	next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});

app.use((err, req, res, next) => {
	const statusCode = err.statusCode || 500;
	const message = err.message || "Internal Server Error";

	return res.status(statusCode).json({
		success: false,
		message,
		errors: err.errors || []
	});
});

export {app}
export {allowedOrigins}
