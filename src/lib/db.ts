import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!MONGODB_URI) {
    // If we are in a test environment (e.g. running scripts), we might not have the URI yet
    // but typically we expect it.
    if (process.env.NODE_ENV === 'production') {
       throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
    }
    // In dev, we might tolerate it for a moment if we are just building, but for runtime it's needed.
    // We will let mongoose throw if connection fails, but here we check existence.
    console.warn('MONGODB_URI is not defined. Database connection will fail unless mocked.');
    // We return null or throw. Throwing is safer.
    // throw new Error('MONGODB_URI is not defined');
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // Fallback or error if URI missing
    const uri = MONGODB_URI || '';
    if (!uri) {
         throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
    }

    cached.promise = mongoose.connect(uri, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectToDatabase;
