import mongoose from 'mongoose';
export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGO_URI is required. See .env.example.');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}
