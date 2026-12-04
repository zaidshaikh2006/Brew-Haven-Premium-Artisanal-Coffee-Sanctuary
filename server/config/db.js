import mongoose from 'mongoose';

let isMongoConnected = false;

/**
 * Connects to MongoDB if MONGODB_URI is configured and reachable.
 * Falls back gracefully to local JSON demo persistence if MongoDB is unavailable,
 * so the app works immediately on any developer machine without extra system installs.
 */
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    console.log('[DB] No MONGODB_URI configured. Running with local JSON demo store.');
    isMongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    isMongoConnected = true;
    console.log('[DB] Connected to MongoDB via Mongoose.');
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[DB] MongoDB unreachable (${err.message}). Falling back to local JSON demo store.`);
    return false;
  }
}

export function usingMongo() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}
