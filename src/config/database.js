const mongoose = require('mongoose');

let isConnected = false;

const connectDb = async () => {
  if (isConnected) {
    console.log('Using existing database connection');
    return;
  }

  try {
    if (!process.env.DB_CONNECTION_SECRET) {
      throw new Error('DB_CONNECTION_SECRET is not defined');
    }

    const db = await mongoose.connect(process.env.DB_CONNECTION_SECRET, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      bufferCommands: false,
    });
    
    isConnected = db.connections[0].readyState === 1;
    console.log('Database connected successfully');
  } catch (err) {
    console.error('Database connection error:', err.message);
    isConnected = false;
    throw err;
  }
};

module.exports = connectDb;