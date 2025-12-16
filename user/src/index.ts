import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { createClient } from 'redis';
import userRoutes from './routes/user.js';
import { connectRabbitMQ} from './config/rabbitmq.js';
import cors from 'cors';


dotenv.config();

connectDB();

connectRabbitMQ();

export const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
        reconnectStrategy: (retries) => {
            if (retries > 10) {
                console.error('Max Redis reconnection attempts reached');
                return new Error('Max retries reached');
            }
            return retries * 50;
        },
    },
});

redisClient.connect().then(() => {
    console.log("Connected to Redis successfully");
}).catch((err) => {
    console.error("Redis connection error:", err);
    process.exit(1);
});

const port = process.env.PORT;//|| 5000;



const app = express();
app.use(cors());
app.use(express.json());


app.use("/api/v1", userRoutes);

app.listen(port, () => {
  console.log(`User service is running on port ${port}`);

});