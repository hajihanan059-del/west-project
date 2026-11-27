import mongoose from 'mongoose';

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Add your MongoDB Atlas connection string to backend/.env');
  }
  await mongoose.connect(uri);
  const host = mongoose.connection.host;
  console.log(`Connected to MongoDB (${host})`);
}
