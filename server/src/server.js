require('dotenv').config();

const createApp = require('./app');
const connectDB = require('./config/db');

const port = process.env.PORT || 4000;

async function start() {
  try {
    await connectDB();
    const app = createApp();

    app.listen(port, () => {
      console.log(`[server] BrokerDash API listening on port ${port}`);
    });
  } catch (err) {
    console.error('[server] Failed to start:', err.message);
    process.exit(1);
  }
}

start();
