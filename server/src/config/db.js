const mongoose = require('mongoose');

/**
 * Opens the Mongoose connection using MONGO_URI from the environment.
 * Fails fast (and loudly) if the variable is missing, rather than
 * silently connecting to nothing or a hardcoded default.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error(
      'MONGO_URI is not set. Copy .env.example to .env and configure it.'
    );
  }

  mongoose.connection.on('connected', () => {
    console.log(`[db] connected to ${mongoose.connection.name}`);
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[db] connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  await mongoose.connect(uri);

  return mongoose.connection;
}

module.exports = connectDB;
