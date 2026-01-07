const mongoose = require('mongoose');

let cachedConnection = null;

const connectDb = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    console.log('Using cached database connection');
    return cachedConnection;
  }

  try {
    if (!process.env.DB_CONNECTION_SECRET) {
      throw new Error('DB_CONNECTION_SECRET is not defined');
    }

    console.log('Creating new database connection...');
    
    const connection = await mongoose.connect(process.env.DB_CONNECTION_SECRET, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 2,
    });
    
    cachedConnection = connection;
    console.log('Database connected successfully');
    return connection;
  } catch (err) {
    console.error('Database connection error:', err);
    cachedConnection = null;
    throw err;
  }
};

module.exports = connectDb;