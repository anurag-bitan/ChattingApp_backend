import amqp from 'amqplib';

let chanel : amqp.Channel;

export const connectRabbitMQ = async() => {
    try {
        const connection = await amqp.connect({
            protocol: "amqp",
            hostname: process.env.Rabbitmq_Host || 'amqps://guest:guest@localhost:5672',
            port: 5672,
            username: process.env.Rabbitmq_Username || 'guest',
            password: process.env.Rabbitmq_Password || 'guest',
        });
        chanel = await connection.createChannel();
        console.log("Connected to RabbitMQ successfully");
    } catch (error) {
        console.error("RabbitMQ connection error:", error);
        process.exit(1);
    }
};

export const publishToQueue = async(queueName: string, message: any) => {
    try {
        if (!chanel) {
            console.error("RabbitMQ channel is not established");
            return;
        }
        await chanel.assertQueue(queueName, { durable: true });
        chanel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
            persistent: true,
        });
        console.log(`Message published to queue ${queueName}`);
    } catch (error) {
        console.error("Error publishing message to queue:", error);
    }
};