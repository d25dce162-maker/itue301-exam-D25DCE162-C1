const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in .env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`[DB] MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
};
module.exports = connectDB;
