const mongoose = require('mongoose');

const connectDb = async () => {
  try {
    if (!process.env.DB_CONNECTION_SECRET) {
      throw new Error('DB_CONNECTION_SECRET is not defined');
    }

    await mongoose.connect(process.env.DB_CONNECTION_SECRET, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
    });
    
    console.log('Database connected successfully');
  } catch (err) {
    console.error('Database connection error:', err.message);
    throw err;
  }
};

module.exports = connectDb;