const amqp = require('amqplib');
const User = require('../auth/models/User');

const connect = async () => {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const channel = await conn.createChannel();
  await channel.assertQueue('user_notifications');

  console.log('Worker: Waiting for messages in user_notifications');

  channel.consume('user_notifications', async (msg) => {
    if (msg !== null) {
      const payload = JSON.parse(msg.content.toString());
      console.log('Worker: Processing', payload);

      // Simulate sending email or SMS
      const user = await User.findById(payload.userId);
      if (user) {
        console.log(`Sent notification to ${user.email}`);
      }

      channel.ack(msg);
    }
  });
};

connect().catch(console.error);
