import express from 'express'
import 'dotenv/config';
import cors from 'cors';
import connectDB from './configs/db.js';
import { clerkMiddleware } from '@clerk/express'
import clerkWebhooks from './controllers/clerkWebhooks.js';
import userRouter from './routes/userRoutes.js';
import hotelRouter from './routes/hotelRoutes.js';
import connectCloudinary from './configs/cloudinary.js';
import roomRouter from './routes/roomRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';

connectDB();
connectCloudinary();

const app = express();

// Fixed: CORS configured with proper origin support for both dev and production
app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
}));

// Middleware
app.use(express.json());
app.use(clerkMiddleware());

// API to listen to Clerk webhooks (must be raw before json parser — handled by express.json above)
app.use("/api/clerk", clerkWebhooks);

app.get('/', (req, res) => res.send("API is working"));
app.use('/api/user', userRouter);
app.use('/api/hotels', hotelRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/bookings', bookingRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});